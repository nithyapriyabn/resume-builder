// import Resume from "../models/Resume.js";
// import User from "../models/User.js";
// import imageKit from "../configs/imageKit.js";
// import fs from "fs";



// // controller for creating a new resume
// // POST: /api/resumes/create
// export const createResume = async (req, res) => {
//     try {
//         const userId = req.userId;
//         const { title} = req.body;

//         // create a new resume
//         const newResume = new Resume({ userId, title });
//         await newResume.save();
//         // return success message
//         return res.status(201).json({ message: "Resume created successfully", resume: newResume });
//     } catch (error) {
//         return res.status(400).json({ message: error.message });
//     }
// }


// // controller for deleting a resume
// // DELETE: /api/resumes/delete








// export const deleteResume = async (req, res) => {
//     try {
//         const userId = req.userId;
//         const { resumeId } = req.params;

//         const deletedResume = await Resume.findOneAndDelete({
//             _id: resumeId,
//             userId
//         });

//         console.log("Deleted Resume ID:", resumeId);
//         console.log("Deleted Resume:", deletedResume);

//         return res.status(200).json({
//             message: "Resume deleted successfully"
//         });
//     } catch (error) {
//         return res.status(400).json({
//             message: error.message
//         });
//     }
// };


// // const deletedResume = await Resume.findOneAndDelete({
// //     _id: resumeId,
// //     userId
// // });

// // console.log("Deleted Resume:", deletedResume);



// // get user resume by id
// // GET: /api/resumes/:id


// // export const getResumeById = async (req, res) => {
// //     try {
// //         const userId = req.userId;
// //         const { resumeId } = req.params;

// //         const resume = await Resume.findOne({ userId, _id: resumeId });

    
// //         if (!resume) {
// //             return res.status(404).json({ message: "Resume not found" });
// //         }

// //         resume.__v = undefined;
// //         resume.createdAt = undefined;
// //         resume.updatedAt = undefined;


// //         return res.status(200).json({ resume });
// //     } catch (error) {
// //         return res.status(400).json({ message: error.message });
// //     }
// // };
       


// // get resume by id public
// // GET: /api/resumes/public

// // export const getPublicResumeById = async (req, res) => {
// //     try {
// //         const { resumeId } = req.params;
// //         const resume = await Resume.findOne({ public: true, _id: resumeId });

// //         if(!resume) {
// //             return res.status(404).json({ message: "Resume not found" });
// //         }
// //         return res.status(200).json({ resume });
// //     } catch (error) {
// //         return res.status(400).json({ message: error.message });
// //     }
// //     }



// // export const getPublicResumeById = async (req, res) => {
// //     try {
// //         const { resumeId } = req.params;
// //         const resume = await Resume.findOne({
// //             public: true,
// //             _id: resumeId,
// //         });

// //         if (!resume) {
// //             return res.status(404).json({
// //                 message: "Resume not found",
// //             });
// //         }

// //         return res.status(200).json({ resume });
// //     } catch (error) {
// //         return res.status(400).json({
// //             message: error.message,
// //         });
// //     }
// // };



// export const getResumeById = async (req, res) => {
//     try {
//         const userId = req.userId;
//         const { resumeId } = req.params;

//         const resume = await Resume.findOne({
//             userId,
//             _id: resumeId,
//         });

//         if (!resume) {
//             return res.status(404).json({
//                 message: "Resume not found",
//             });
//         }

//         resume.__v = undefined;
//         resume.createdAt = undefined;
//         resume.updatedAt = undefined;

//         return res.status(200).json({ resume });
//     } catch (error) {
//         return res.status(400).json({
//             message: error.message,
//         });
//     }
// };





//     // controller for updating a resume
// // PUT: /api/resumes/update/:id
// export const updateResume = async (req, res) => {
//     try {
//         const userId = req.userId;
//         const { resumeId, resumeData, removeBackground } = req.body;
//         const image = req.file;

//         console.log("Resume ID:", resumeId);
//         console.log("Resume Data:", resumeData);

//         let resumeDataCopy;

//         if (typeof resumeData === "string") {
//             resumeDataCopy = JSON.parse(resumeData);
//         } else {
//             resumeDataCopy = structuredClone(resumeData);
//         }

//         if (image) {
//             const imageBufferData = fs.createReadStream(image.path);

//             const response = await imageKit.files.upload({
//                 file: imageBufferData,
//                 fileName: "resume.png",
//                 folder: "user-resumes",
//                 transformation: {
//                     pre:
//                         "w-300,h-300,fo-face,z-0.75" +
//                         (removeBackground ? ",e-bgremove" : "")
//                 }
//             });

//             resumeDataCopy.personal_info.image = response.url;
//         }

//         const resume = await Resume.findByIdAndUpdate(
//             resumeId,
//             resumeDataCopy,
//             { new: true }
//         );

//         return res.status(200).json({
//             message: "Saved Successfully",
//             resume
//         });

//     } catch (error) {
//         return res.status(400).json({
//             message: error.message
//         });
//     }
// };












import Resume from "../models/Resume.js";
import imageKit from "../configs/imageKit.js";
import fs from "fs";

// =======================================
// Create Resume
// POST: /api/resumes/create
// =======================================
export const createResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { title } = req.body;

        const newResume = new Resume({
            userId,
            title,
        });

        await newResume.save();

        return res.status(201).json({
            message: "Resume created successfully",
            resume: newResume,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

// =======================================
// Delete Resume
// DELETE: /api/resumes/delete/:resumeId
// =======================================
export const deleteResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;

        const deletedResume = await Resume.findOneAndDelete({
            _id: resumeId,
            userId,
        });

        if (!deletedResume) {
            return res.status(404).json({
                message: "Resume not found",
            });
        }

        return res.status(200).json({
            message: "Resume deleted successfully",
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

// =======================================
// Get Resume By ID (Private)
// GET: /api/resumes/get/:resumeId
// =======================================
export const getResumeById = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;

        const resume = await Resume.findOne({
            _id: resumeId,
            userId,
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found",
            });
        }

        resume.__v = undefined;
        resume.createdAt = undefined;
        resume.updatedAt = undefined;

        return res.status(200).json({
            resume,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

// =======================================
// Get Public Resume
// GET: /api/resumes/public/:resumeId
// =======================================
export const getPublicResumeById = async (req, res) => {
    try {
        const { resumeId } = req.params;

        const resume = await Resume.findOne({
            _id: resumeId,
            public: true,
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found",
            });
        }

        return res.status(200).json({
            resume,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

// =======================================
// Update Resume
// PUT: /api/resumes/update
// =======================================
export const updateResume = async (req, res) => {
    try {
        const { resumeId, resumeData, removeBackground } = req.body;
        const image = req.file;

        let resumeDataCopy;

        if (typeof resumeData === "string") {
            resumeDataCopy = JSON.parse(resumeData);
        } else {
            resumeDataCopy = structuredClone(resumeData);
        }

        if (image) {
            const imageBufferData = fs.createReadStream(image.path);

            const response = await imageKit.files.upload({
                file: imageBufferData,
                fileName: "resume.png",
                folder: "user-resumes",
                transformation: {
                    pre:
                        "w-300,h-300,fo-face,z-0.75" +
                        (removeBackground ? ",e-bgremove" : ""),
                },
            });

            resumeDataCopy.personal_info.image = response.url;
        }

        const resume = await Resume.findByIdAndUpdate(
            resumeId,
            resumeDataCopy,
            {
                new: true,
            }
        );

        return res.status(200).json({
            message: "Saved Successfully",
            resume,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};