import React, { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import api from "../configs/api.js";

// Change this path if needed

const ProfessionalSummaryForm = ({ data, onChange, setResumeData }) => {
  const { token } = useSelector((state) => state.auth);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateProfessionalSummary = async () => {
    try {
      setIsGenerating(true);

      const prompt = `Enhance my professional summary: "${data}"`;

      // const response = await api.post(
      //   "/api/ai/enhance-pro-sum",
      //   { userContent: prompt },
      //   {
      //     headers: {
      //       Authorization: token,
      //     },
      //   }
      // );


      const response = await api.post(
  "/api/ai/enhance-pro-sum",
  { userContent: prompt },
  {
    headers: {
      Authorization: token,
    },
  }
);

console.log("AI RESPONSE:", response.data);

      setResumeData((prev) => ({
  ...prev,
  professional_summary: response.data.enhancedContent,
}));
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            Professional Summary
          </h3>

          <p className="text-sm text-gray-500">
            Add a summary for your resume here.
          </p>
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={generateProfessionalSummary}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Enhancing...
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              AI Enhance
            </>
          )}
        </button>
      </div>

      <div className="mt-6">
        <textarea
          value={data || ""}
          onChange={(e) => onChange(e.target.value)}
          rows={7}
          className="w-full p-4 border text-sm border-gray-300 rounded-lg focus:ring focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-none"
          placeholder="Write a compelling professional summary that highlights your key strengths, experience, and career objectives..."
        />

        <p className="mt-2 text-xs text-gray-500 w-4/5 mx-auto text-center">
          Tip: Keep it concise (3–4 sentences) and focus on your most relevant
          achievements, skills, and career goals.
        </p>
      </div>
    </div>
  );
};

export default ProfessionalSummaryForm;