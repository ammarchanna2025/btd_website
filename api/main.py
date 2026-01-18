from fastapi import FastAPI, HTTPException, File, UploadFile, Form
import nibabel as nib
import numpy as np
import torch
from monai.networks.nets import UNet
from monai.transforms.compose import Compose
from monai.transforms.intensity.array import ScaleIntensityRange
from monai.transforms.utility.array import ToTensor
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Optional
import os

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Models ---
class VolumeDetails(BaseModel):
    tumor_core: str
    whole_tumor: str
    enhancing_tumor: str
    brain_volume: str

class ConfidenceScores(BaseModel):
    tumor_core: Optional[float]
    whole_tumor: Optional[float]
    enhancing_tumor: Optional[float]

class StageDetails(BaseModel):
    brain_volume: str  # Now staging based on brain volume

class TumorResult(BaseModel):
    tumor_core: str
    whole_tumor: str
    enhancing_tumor: str
    volumes_mm3: VolumeDetails
    confidence: ConfidenceScores
    stage: StageDetails  # Now based on brain volume

class TumorResponse(BaseModel):
    results: TumorResult

class PatientRequest(BaseModel):
    patient_id: str
    image: str  # path to BRATS_485_0000.nii.gz (flair)

# --- Segmentation Class ---
class BraTSSegmentor:
    def __init__(self, model_path="D:/mern-auth/api/model_path/SegModel.pth"):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = self._load_model(model_path)
        self.model.eval()

        self.preprocess = Compose([
            ScaleIntensityRange(a_min=0, a_max=99, b_min=0, b_max=1, clip=True),
            ToTensor()
        ])

    def _load_model(self, model_path):
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file not found at {model_path}")
            
        model = UNet(
            spatial_dims=3,
            in_channels=4,
            out_channels=3,
            channels=(16, 32, 64, 128, 256),
            strides=(2, 2, 2, 2),
            num_res_units=2,
        ).to(self.device)
        
        try:
            model.load_state_dict(torch.load(model_path, map_location=self.device))
        except Exception as e:
            raise ValueError(f"Error loading model: {str(e)}")
            
        return model

    def classify_stage(self, brain_volume_mm3):
        if brain_volume_mm3 < 1000000:    # Stage thresholds based on brain volume
            return "Stage I"
        elif brain_volume_mm3 < 1200000:
            return "Stage II"
        elif brain_volume_mm3 < 1500000:
            return "Stage III"
        else:
            return "Stage IV"

    def process_patient(self, patient_id, flair_path):
        try:
            if not os.path.exists(flair_path):
                raise FileNotFoundError(f"Flair image not found at {flair_path}")

            t1_path = flair_path.replace("_0000", "_0001")
            t1ce_path = flair_path.replace("_0000", "_0002")
            t2_path = flair_path.replace("_0000", "_0003")

            for path in [t1_path, t1ce_path, t2_path]:
                if not os.path.exists(path):
                    raise FileNotFoundError(f"Required image not found: {path}")

            flair = self._load_modality(flair_path)
            t1 = self._load_modality(t1_path)
            t1ce = self._load_modality(t1ce_path)
            t2 = self._load_modality(t2_path)

            with torch.no_grad():
                input_tensor = torch.cat([flair, t1, t1ce, t2], dim=0).unsqueeze(0).to(self.device)
                output = torch.sigmoid(self.model(input_tensor))

            whole_tumor_mask = (output[0, 1].cpu().numpy() > 0.5).astype(np.uint8)
            tumor_core_mask = (output[0, 0].cpu().numpy() > 0.5).astype(np.uint8)
            enhancing_tumor_mask = (output[0, 2].cpu().numpy() > 0.5).astype(np.uint8)

            voxel_volume = 1  # mm³
            whole_tumor_volume = np.sum(whole_tumor_mask) * voxel_volume
            tumor_core_volume = np.sum(tumor_core_mask) * voxel_volume
            enhancing_tumor_volume = np.sum(enhancing_tumor_mask) * voxel_volume
            brain_mask = (flair.squeeze().cpu().numpy() > 0)
            brain_volume = np.sum(brain_mask) * voxel_volume

            tumor_core_percent = round((tumor_core_volume / brain_volume) * 100, 2) if brain_volume > 0 else 0
            whole_tumor_percent = round((whole_tumor_volume / brain_volume) * 100, 2) if brain_volume > 0 else 0
            enhancing_tumor_percent = round((enhancing_tumor_volume / brain_volume) * 100, 2) if brain_volume > 0 else 0

            tumor_core_conf = float(output[0, 0][tumor_core_mask == 1].mean().cpu()) if tumor_core_mask.any() else None
            whole_tumor_conf = float(output[0, 1][whole_tumor_mask == 1].mean().cpu()) if whole_tumor_mask.any() else None
            enhancing_tumor_conf = float(output[0, 2][enhancing_tumor_mask == 1].mean().cpu()) if enhancing_tumor_mask.any() else None

            return {
                "results": {
                    "tumor_core": f"{tumor_core_percent}%",
                    "whole_tumor": f"{whole_tumor_percent}%",
                    "enhancing_tumor": f"{enhancing_tumor_percent}%",
                    "volumes_mm3": {
                        "tumor_core": f"{int(tumor_core_volume):,}mm³",
                        "whole_tumor": f"{int(whole_tumor_volume):,}mm³",
                        "enhancing_tumor": f"{int(enhancing_tumor_volume):,}mm³",
                        "brain_volume": f"{int(brain_volume):,}mm³"
                    },
                    "confidence": {
                        "tumor_core": round(tumor_core_conf, 4) if tumor_core_conf is not None else None,
                        "whole_tumor": round(whole_tumor_conf, 4) if whole_tumor_conf is not None else None,
                        "enhancing_tumor": round(enhancing_tumor_conf, 4) if enhancing_tumor_conf is not None else None,
                    },
                    "stage": {
                        "brain_volume": self.classify_stage(brain_volume)  # Now based on brain volume
                    }
                }
            }

        except Exception as e:
            raise ValueError(f"Error processing patient {patient_id}: {str(e)}")

    def _load_modality(self, path):
        try:
            img = nib.load(path)
            data = img.get_fdata()
            data = data[56:184, 56:184, 13:141]  # crop
            return self.preprocess(data[np.newaxis, ...])
        except Exception as e:
            raise ValueError(f"Error loading modality {path}: {str(e)}")

# Initialize segmentor
try:
    segmentor = BraTSSegmentor()
except Exception as e:
    print(f"Failed to initialize segmentor: {e}")
    raise

# --- API ---
@app.post("/analyze", response_model=TumorResponse)
async def analyze_tumor(
    patient_id: str = Form(...),
    nifti_file: UploadFile = File(...)
):
    # Save the uploaded file
    file_location = f"temp_uploads/{nifti_file.filename}"
    with open(file_location, "wb") as f:
        f.write(await nifti_file.read())
    try:
        results = segmentor.process_patient(patient_id, file_location)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"message": "BraTS Tumor Segmentation API - POST to /analyze"}