# Implementation Plan - MERN Resume Builder Analysis & Bug Fixes

This implementation plan details the full analysis and the proposed fixes for the MERN Resume Builder codebase to match the reference site's functionality and visual structure.

---

## User Review Required

> [!IMPORTANT]
> The database schema defines `experiences` and `project`, while the frontend uses `experience` and `projects`. We are aligning both to `experience` (singular) and `projects` (plural) to match the React state definitions, form handlers, and the classic template. This requires modifying the MongoDB schema and the AI parser prompt.

> [!WARNING]
> The JWT token is signed with the user ID in the key `id`, but decoded using `userId`. This causes `req.userId` to be `undefined` across all authenticated requests, leading to resumes being saved under `null` user IDs and users seeing all resumes in the database. Fixes are proposed for both token signing/decoding and database queries.

---

## Proposed Changes

### 1. Database Schema & AI Controller

#### [MODIFY] [Resume.js](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/server/models/Resume.js)
- **Problem**: Missing `title` field from schema causes `title` to be silently stripped by Mongoose. Inconsistent names `experiences` (plural) and `project` (singular) mismatch the frontend state keys (`experience` and `projects`).
- **Fix**: Add the `title` field and rename fields to match the frontend keys.
- **Old Code**:
```javascript
const ResumeSchema = new mongoose.Schema({
    userId : {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
    
    public: {type: Boolean, default: false},
    template: {type: String, default: "classic"},
    accent_color: {type: String, default: ''},
    professional_summary: {type: String, default: ''},
    skills: [{type: String}],
    personal_info: {
        ...
    },
    experiences: [{
        company: {type: String},
        position: {type: String},
        start_date: {type: String},
        end_date: {type: String},
        description: {type: String},
        is_current: {type: Boolean},
    }
],
    project: [{
        name: {type: String},
        type: {type: String},
        description: {type: String},
    }],
    education: [{ ... }]
```
- **New Code**:
```javascript
const ResumeSchema = new mongoose.Schema({
    userId : {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
    title: {type: String, default: 'Untitled Resume'},
    public: {type: Boolean, default: false},
    template: {type: String, default: "classic"},
    accent_color: {type: String, default: ''},
    professional_summary: {type: String, default: ''},
    skills: [{type: String}],
    personal_info: {
        image: {type: String, default: ''},
        full_name: {type: String, default: ''},
        profession: {type: String, default: ''},
        email: {type: String, default: ''},
        phone: {type: String, default: ''},
        location: {type: String, default: ''},
        linkedin: {type: String, default: ''},
        website: {type: String, default: ''},
    },
    experience: [{
        company: {type: String},
        position: {type: String},
        start_date: {type: String},
        end_date: {type: String},
        description: {type: String},
        is_current: {type: Boolean},
    }],
    projects: [{
        name: {type: String},
        type: {type: String},
        description: {type: String},
    }],
    education: [{
        institution: {type: String},
        degree: {type: String},
        field: {type: String},
        graduation_date: {type: String},
        gpa: {type: String},
    }],
}, {timestamps: true, minimize: false})
```

#### [MODIFY] [aiController.js](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/server/controllers/aiController.js)
- **Problem**: Instructs AI to output `experiences` and `project` instead of standard `experience` and `projects`.
- **Fix**: Update the extraction format instructions in the user prompt to reflect the aligned schema.
- **Old Code (Lines 103-116)**:
```javascript
    experiences: [{
        company: {type: String},
        ...
    }
],
    project: [{
        name: {type: String},
        ...
    }],
```
- **New Code**:
```javascript
    experience: [{
        company: "Company Name",
        position: "Job Title",
        start_date: "YYYY-MM",
        end_date: "YYYY-MM or empty",
        description: "Job description text",
        is_current: false
    }],
    projects: [{
        name: "Project Name",
        type: "Project Type/Technologies",
        description: "Project description"
    }],
```

---

### 2. Authentication & User Queries

#### [MODIFY] [authMiddleware.js](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/server/middlewares/authMiddleware.js)
- **Problem**: Decodes `decoded.userId` instead of `decoded.id` (which is what is signed into the JWT token).
- **Fix**: Extract `id` and assign to `req.userId`.
- **Old Code (Line 10)**:
```javascript
        req.userId = decoded.userId;
```
- **New Code**:
```javascript
        req.userId = decoded.id;
```

#### [MODIFY] [userController.js](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/server/controllers/userController.js)
- **Problem**: Queries resumes via `Resume.find({ user: userId })` which doesn't match the schema's `userId` field name.
- **Fix**: Query by `userId`.
- **Old Code (Line 111)**:
```javascript
        const resumes = await Resume.find({ user: userId });
```
- **New Code**:
```javascript
        const resumes = await Resume.find({ userId });
```

---

### 3. Frontend Layout & Interactive Elements

#### [MODIFY] [Dashboard.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/pages/Dashboard.jsx)
- **Problems**:
  1. Nested interactive items inside a `<button>` causing click propagation bugs.
  2. Typo Lucide icon imports: `UploadCloudIcon`, `FilePenLineIcon`, `TrashIcon`, `PencilIcon`, `XIcon`, `LoaderCircleIcon` do not exist.
  3. Close button in Create Resume modal sets `setEditResumeId(false)` instead of `setShowCreateResume(false)`.
  4. Dynamic user name is hardcoded to "Joe Doe". Welcome banner is hidden on larger screens (`sm:hidden`).
- **Fix**:
  - Replace outer `<button>` with a styled interactive `<div>`.
  - Fix Lucide React imports to standard names: `UploadCloud`, `FilePenLine`, `Trash2`, `Pencil`, `X`, `LoaderCircle`.
  - Put "Create Resume" and "Upload Existing" inside the responsive grid container with cards to align size, spacing, and hover states.
  - Dynamically read `user.name` and make the welcome message fully responsive.
- **Old Code (Imports)**:
```javascript
import { UploadCloudIcon, Plus, FilePenLineIcon, TrashIcon, PencilIcon, XIcon } from "lucide-react";
import { LoaderCircleIcon } from "lucide-react";
```
- **New Code (Imports)**:
```javascript
import { UploadCloud, Plus, FilePenLine, Trash2, Pencil, X, LoaderCircle } from "lucide-react";
```

- **Old Code (Cards Rendering & Spacing - Lines 128-312)**:
```javascript
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-2xl font-medium mb-6 bg-gradient-to-r from-slate-600 to-slate-700 bg-clip-text text-transparent sm:hidden">
          Welcome, Joe Doe
        </p>
        <div className="flex gap-4">
          {/* Create Resume */}
          <button onClick={() => setShowCreateResume(true)} ...>...</button>
          {/* Upload Resume */}
          <button onClick={() => setShowUploadResume(true)} ...>...</button>
        </div>
        <hr className="border-slate-300 my-6 sm:w-[305px]" />
        <div className="grid grid-cols-2 sm:flex flex-wrap gap-4">
          {allResumes.map((resume, index) => {
            const baseColor = colors[index % colors.length];
            return (
              <button key={resume._id} onClick={() => navigate(`/app/builder/${resume._id}`)} ...>
                ...
                <div onClick={(e) => e.stopPropagation()} className="absolute top-1 right-1 group-hover:flex items-center hidden">
                  <TrashIcon onClick={() => deleteResume(resume._id)} ... />
                  <PencilIcon onClick={() => { setEditResumeId(resume._id); setTitle(resume.title); }} ... />
                </div>
              </button>
            )
          })}
        </div>
      </div>
```
- **New Code (Cards Rendering & Spacing)**:
```javascript
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-2xl font-medium mb-6 bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent">
          Welcome, {user?.name || "User"}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {/* Create Resume Card */}
          <div
            onClick={() => setShowCreateResume(true)}
            className="bg-white aspect-[3/4] flex flex-col items-center justify-center rounded-xl gap-3 text-slate-600 border border-dashed border-slate-300 group hover:border-indigo-500 hover:shadow-md transition-all duration-300 cursor-pointer p-4"
          >
            <div className="p-3 bg-indigo-50 group-hover:bg-indigo-100 text-indigo-600 rounded-full transition-colors">
              <Plus className="size-6" />
            </div>
            <p className="text-sm font-semibold group-hover:text-indigo-600 transition-colors">
              Create Resume
            </p>
          </div>

          {/* Upload Resume Card */}
          <div
            onClick={() => setShowUploadResume(true)}
            className="bg-white aspect-[3/4] flex flex-col items-center justify-center rounded-xl gap-3 text-slate-600 border border-dashed border-slate-300 group hover:border-purple-500 hover:shadow-md transition-all duration-300 cursor-pointer p-4"
          >
            <div className="p-3 bg-purple-50 group-hover:bg-purple-100 text-purple-600 rounded-full transition-colors">
              <UploadCloud className="size-6" />
            </div>
            <p className="text-sm font-semibold group-hover:text-purple-600 transition-colors">
              Upload Existing
            </p>
          </div>

          {/* Resume Cards */}
          {allResumes.map((resume, index) => {
            const baseColor = colors[index % colors.length];
            return (
              <div
                key={resume._id}
                onClick={() => navigate(`/app/builder/${resume._id}`)}
                className="relative bg-white aspect-[3/4] flex flex-col items-center justify-center rounded-xl gap-2 border border-slate-200/80 group hover:border-slate-300 hover:shadow-md transition-all duration-300 cursor-pointer p-4"
              >
                <div 
                  className="absolute top-0 left-0 right-0 h-1.5 rounded-t-xl" 
                  style={{ backgroundColor: baseColor }}
                />
                <div 
                  className="p-3 rounded-full mb-2 transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: baseColor + '10', color: baseColor }}
                >
                  <FilePenLine className="size-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800 text-center px-2 line-clamp-2">
                  {resume.title || "Untitled Resume"}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Updated {new Date(resume.updatedAt).toLocaleDateString()}
                </p>
                <div 
                  onClick={(e) => e.stopPropagation()} 
                  className="absolute top-3 right-3 flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <button 
                    onClick={() => { setEditResumeId(resume._id); setTitle(resume.title || ""); }}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button 
                    onClick={() => deleteResume(resume._id)}
                    className="p-1.5 hover:bg-red-50 rounded-lg text-slate-500 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
```

---

### 4. Page Errors & Incomplete Paths

#### [MODIFY] [ResumeBuilder.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/pages/ResumeBuilder.jsx)
- **Problem**:
  1. API path missing a slash `/api/resumes/get` + `resumeId`.
  2. Typos in Lucide icon names: `Share2Icon`, `EyeIcon`, `EyeOffIcon`, `DownloadIcon`, `ArrowLeftIcon`, `FolderIcon`.
- **Fix**:
  - Update get path to `/api/resumes/get/`.
  - Fix standard icon imports from `lucide-react`.
- **Old Code (Line 52)**:
```javascript
      const { data } = await api.get('/api/resumes/get' + resumeId, {
```
- **New Code**:
```javascript
      const { data } = await api.get('/api/resumes/get/' + resumeId, {
```

#### [MODIFY] [Preview.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/pages/Preview.jsx)
- **Problem**: Missing `api` import from configurations. `Loader` imported from `lucide-react` instead of using the custom loading spinner.
- **Fix**: Import `api` and custom `Loader` correctly.
- **Old Code (Imports)**:
```javascript
import { Loader, ArrowLeftIcon } from "lucide-react";
```
- **New Code**:
```javascript
import api from '../configs/api.js';
import Loader from '../components/Loader';
import { ArrowLeftIcon } from "lucide-react";
```

#### [MODIFY] [ExperienceForm.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/components/ExperienceForm.jsx)
- **Problem**: Missing hook/state imports (`useState`, `useSelector`, `toast`, `api`, `Loader2`). Uses undefined state `generatingIndex` and method `setGeneratingIndex`.
- **Fix**: Add all missing imports, use `isGenerating` state correctly, and replace `Loader2` with `LoaderCircle`.
- **Old Code**:
```javascript
import React from 'react'
import { Plus, Briefcase, Trash2, Sparkles } from "lucide-react";

const ExperienceForm = ({ data, onChange }) => {
  const { token } = useSelector((state) => state.auth);
  const [isGenerating, setIsGenerating] = useState(-1);
  ...
  const generateDescription = async (index) => {
    setGeneratingIndex(index)
    ...
```
- **New Code**:
```javascript
import React, { useState } from 'react'
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import api from '../configs/api.js';
import { Plus, Briefcase, Trash2, Sparkles, LoaderCircle } from "lucide-react";

const ExperienceForm = ({ data, onChange }) => {
  const { token } = useSelector((state) => state.auth);
  const [generatingIndex, setGeneratingIndex] = useState(-1);
  ...
  const generateDescription = async (index) => {
    setGeneratingIndex(index);
    ...
```

#### [MODIFY] [SkillsForm.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/components/SkillsForm.jsx)
- **Problem**: Typo in event handler parameter `e.key` (should be `event.key`). Typo in disabled attribute `!newSkill.trim` (should be `!newSkill.trim()`).
- **Fix**: Fix the handler parameters and disable checks.
- **Old Code (Lines 19-24, Line 38)**:
```javascript
    const handleKeyPress = (event) => {
        if(e.key === 'Enter') {
            event.preventDefault();
            addSkill();
        }
    }
...
<button onClick={addSkill} disabled={!newSkill.trim} ...>
```
- **New Code**:
```javascript
    const handleKeyPress = (event) => {
        if(event.key === 'Enter') {
            event.preventDefault();
            addSkill();
        }
    }
...
<button onClick={addSkill} disabled={!newSkill.trim()} ...>
```

#### [MODIFY] [ProfessionalSummaryForm.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/components/ProfessionalSummaryForm.jsx)
- **Problem**: Sets state key `professionalSummary` instead of database field `professional_summary`.
- **Fix**: Update the state correctly.
- **Old Code (Line 31)**:
```javascript
        professionalSummary: response.data.aiContent,
```
- **New Code**:
```javascript
        professional_summary: response.data.enhancedContent,
```

#### [MODIFY] [PersonalInfoForm.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/components/PersonalInfoForm.jsx)
- **Problem**: Typos `forcus:ring-blue-500` and style `p1-4`.
- **Fix**: Fix the typos.
- **Old Code (Lines 53, 84)**:
```javascript
                <div className='flex flex-col gap-1 p1-4 text-sm'>
...
                    forcus:ring-blue-500 focus:border-blue-500 outline-none
```
- **New Code**:
```javascript
                <div className='flex flex-col gap-1 pl-4 text-sm'>
...
                    focus:ring-blue-500 focus:border-blue-500 outline-none
```

---

### 5. Template Updates

#### [MODIFY] [MinimalTemplate.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/components/templates/MinimalTemplate.jsx)
- **Problem**: Uses `data.project` instead of aligned `data.projects`.
- **Fix**: Change to `data.projects`.

#### [MODIFY] [ModernTemplate.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/components/templates/ModernTemplate.jsx)
- **Problem**: Uses `data.project` instead of aligned `data.projects`.
- **Fix**: Change to `data.projects`.

#### [MODIFY] [MinimalImageTemplate.jsx](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/client/src/components/templates/MinimalImageTemplate.jsx)
- **Problem**: Uses `data.project` instead of aligned `data.projects`.
- **Fix**: Change to `data.projects`.

---

### 6. Environment Configurations

#### [MODIFY] [.env](file:///c:/Users/nithy/OneDrive/Desktop/resume-builder/server/.env)
- **Problem**: Typo in OpenAI compatible model name `gemini-3.6-flash`.
- **Fix**: Change to `gemini-1.5-flash` or `gemini-2.5-flash`.
- **Old Code**:
```
OPENAI_API_MODEL = "gemini-3.6-flash"
```
- **New Code**:
```
OPENAI_API_MODEL = "gemini-1.5-flash"
```

---

## Verification Plan

### Automated Tests
- Since there are no unit tests in the client or server, verification will be done manually by checking that everything compiles, starting the servers, and validating functionality.

### Manual Verification
- **Login / Register**: Register a new user, check that token is saved, and user name appears dynamically.
- **Dashboard Grid**: Verify grid sizing on mobile and desktop, spacing, and hover transitions.
- **Resume Creation**: Click "Create Resume", enter title, check database collection to ensure `title` and `userId` are correctly populated.
- **Resume Edit**: Edit data (Experiences, Projects, Education) and check that changes are correctly saved to MongoDB under the correct fields.
- **AI Enhancement**: Click "AI Enhance" on summary and job description, verify that it updates.
- **Delete Resume**: Delete a resume, check that the correct card is removed in the UI and the correct document is deleted in MongoDB.
