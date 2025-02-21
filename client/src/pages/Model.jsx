import { assets } from "../assets/assets";
import { useNavigate } from "react-router-dom";

const Model = () => {

    const navigate = useNavigate();


  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to-purple-400">
        <img
                onClick={() => navigate("/")}
                src={assets.logo}
                alt=""
                className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"
              />

        <form  className="bg-slate-900 p-8 rounded-lg w-96 text-sm">
                  <h1 className="text-white text-2xl font-semibold text-center mb-4">
                    Upload 
                  </h1>
                  <p className="text-center mb-6 text-indigo-300">
                    Upload the file to predict the brain tumour
                  </p>
                  <div className="relative">
                    <input
                      type="file"
                      placeholder=""
                    //   className='w-full bg-gray-800 text-gray-400 text-sm rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent p-2'
                      className="w-full text-gray-400 text-sm rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-800 file:bg-gray-800 file:text-gray-400 file:border- file:mr-4 file:py-2 file:px-4"
                      
                      required
                    />
                  </div>
        
                  <button className="w-full py-2 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full mt-3">
                    Submit
                  </button>
                </form>
    </div>
  )
}

export default Model



{/* <input
          type="file"
          id="file_input"
          className="w-full bg-gray-800 text-gray-400 text-sm rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent p-2"
        /> */}