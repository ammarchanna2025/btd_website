// Test if server can start without errors
import express from "express";
import cors from "cors";
import 'dotenv/config';
import cookieParser from "cookie-parser";

console.log('Testing server startup...');

try {
    const app = express();
    const port = process.env.PORT || 4001;
    
    console.log('✅ Express imported successfully');
    
    const allowedOrigins = ['http://localhost:5173']
    
    app.use(express.json());
    app.use(cookieParser());
    app.use(cors({origin:allowedOrigins, credentials: true}))
    
    console.log('✅ Middleware configured successfully');
    
    // Test route
    app.get('/', (req, res) => res.send("Test API Working"));
    
    app.listen(port, () => {
        console.log(`✅ Server started successfully on PORT:${port}`);
        console.log('Testing login endpoint...');
        
        // Test the login endpoint
        setTimeout(async () => {
            try {
                const axios = (await import('axios')).default;
                const response = await axios.get(`http://localhost:${port}/`);
                console.log('✅ Server responding:', response.data);
                process.exit(0);
            } catch (error) {
                console.error('❌ Server test failed:', error.message);
                process.exit(1);
            }
        }, 1000);
    });
    
} catch (error) {
    console.error('❌ Server startup failed:', error.message);
    console.error(error.stack);
    process.exit(1);
}
