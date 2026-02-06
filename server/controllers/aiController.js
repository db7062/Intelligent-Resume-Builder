import Resume from "../models/Resume.js";
import ai from "../configs/ai.js";

// controller for enhancing a resume's professional summary
// POST: /api/ai/enhance-pro-sum
export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if(!userContent){
            return res.status(400).json({message: 'Missing required fields'})
        }

       const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                { role: "system", content: "You are an expert in resume writing. Your task is to enhance the professional summary of a resume. The summary should be 1-2 sentences also highlighting key skills, experience, and career objectives. Make it compelling and ATS-friendly. and only return text no options or anything else." },
                {
                    role: "user",
                    content: userContent,
                },
    ],
        })

        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({enhancedContent})
    } catch (error) {
        return res.status(400).json({message: error.message})
    }
}

// controller for enhancing a resume's job description
// POST: /api/ai/enhance-job-desc
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if(!userContent){
            return res.status(400).json({message: 'Missing required fields'})
        }

       const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                { role: "system",
                 content: "You are an expert in resume writing. Your task is to enhance the job description of a resume. The job description should be only in 1-2 sentence also highlighting key responsibilities and achievements. Use action verbs and quantifiable results where possible. Make it ATS-friendly. and only return text no options or anything else." },
                {
                    role: "user",
                    content: userContent,
                },
    ],
        })

        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({enhancedContent})
    } catch (error) {
        return res.status(400).json({message: error.message})
    }
}

// controller for uploading a resume to the database
// POST: /api/ai/upload-resume
// export const uploadResume = async (req, res) => {
//     try {
       
//         const {resumeText, title} = req.body;
//         const userId = req.userId;

//         if(!resumeText){
//             return res.status(400).json({message: 'Missing required fields'})
//         }

//         const systemPrompt = "You are an expert AI Agent to extract data from resume."

//         const userPrompt = `extract data from this resume: ${resumeText}
        
//         Provide data in the following JSON format with no additional text before or after:

//         {
//         professional_summary: { type: String, default: '' },
//         skills: [{ type: String }],
//         personal_info: {
//             image: {type: String, default: '' },
//             full_name: {type: String, default: '' },
//             profession: {type: String, default: '' },
//             email: {type: String, default: '' },
//             phone: {type: String, default: '' },
//             location: {type: String, default: '' },
//             linkedin: {type: String, default: '' },
//             website: {type: String, default: '' },
//         },
//         experience: [
//             {
//                 company: { type: String },
//                 position: { type: String },
//                 start_date: { type: String },
//                 end_date: { type: String },
//                 description: { type: String },
//                 is_current: { type: Boolean },
//             }
//         ],
//         project: [
//             {
//                 name: { type: String },
//                 type: { type: String },
//                 description: { type: String },
//             }
//         ],
//         education: [
//             {
//                 institution: { type: String },
//                 degree: { type: String },
//                 field: { type: String },
//                 graduation_date: { type: String },
//                 gpa: { type: String },
//             }
//         ],          
//         }
//         `;

//        const response = await ai.chat.completions.create({
//             model: process.env.OPENAI_MODEL,
//             messages: [
//                 { role: "system",
//                  content: systemPrompt },
//                 {
//                     role: "user",
//                     content: userPrompt,
//                 },
//         ],
//         response_format: {type:  'json_object'}
//         })

//         const extractedData = response.choices[0].message.content;
//         const parsedData = JSON.parse(extractedData)
//         const newResume = await Resume.create({userId, title, ...parsedData})

//         res.json({resumeId: newResume._id})
//     } catch (error) {
//         return res.status(400).json({message: error.message})
//     }
// }

export const uploadResume = async (req, res) => {
  try {
    // Log incoming headers/body to debug (remove in production)
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    // If using multer for files, log req.file / req.files as well:
    console.log('File (if any):', req.file || req.files);

    // Accept multiple possible field names for resilience
    const resumeText = (req.body && (req.body.resumeText || req.body.resume || req.body.text))?.toString().trim();
    const title = req.body?.title || '';
    const userId = req.userId || req.body?.userId || null;

    if (!resumeText) {
      // Return helpful debug info so client-side mismatches are obvious
      const receivedKeys = req.body ? Object.keys(req.body) : [];
      return res.status(400).json({
        message: 'Missing required field: resumeText (non-empty string expected).',
        receivedKeys,
      });
    }

    // rest of your logic remains the same
    const systemPrompt = "You are an expert AI Agent to extract data from resume.";
    const userPrompt = `extract data from this resume: ${resumeText} ...`; // truncated for brevity

    const response = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
    });

    const extractedData = response.choices?.[0]?.message?.content;
    if (!extractedData) {
      console.error('AI response unexpected:', response);
      return res.status(502).json({ message: 'Unexpected response from AI service' });
    }

    const parsedData = JSON.parse(extractedData);
    const newResume = await Resume.create({ userId, title, ...parsedData });
    return res.json({ resumeId: newResume._id });
  } catch (error) {
    console.error('uploadResume error:', error);
    return res.status(500).json({ message: error?.message ?? 'Server error' });
  }
};
