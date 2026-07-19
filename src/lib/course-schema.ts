import { z } from "zod";

export const engineeringBranches = {
  "Computer Science": ["Data Structures & Algorithms", "Database Management Systems", "Computer Networks", "Operating Systems", "Software Engineering", "Theory of Computation", "Machine Learning", "Web Technologies"],
  "Information Technology": ["Data Structures & Algorithms", "Database Management Systems", "Computer Networks", "Cloud Computing", "Cyber Security", "Web Technologies"],
  "Artificial Intelligence & Data Science": ["Machine Learning", "Deep Learning", "Data Structures & Algorithms", "Data Mining", "Computer Vision", "Natural Language Processing"],
  "Electronics & Communication": ["Analog Electronics", "Digital Electronics", "Signals & Systems", "Communication Systems", "VLSI Design", "Embedded Systems"],
  "Electrical Engineering": ["Circuit Theory", "Power Systems", "Electrical Machines", "Control Systems", "Power Electronics", "Measurements & Instrumentation"],
  "Mechanical Engineering": ["Engineering Mechanics", "Thermodynamics", "Fluid Mechanics", "Dynamics of Machines", "Machine Design", "Heat Transfer", "Manufacturing Processes"],
  "Civil Engineering": ["Strength of Materials", "Structural Analysis", "Soil Mechanics", "Geotechnical Engineering", "Fluid Mechanics", "Transportation Engineering", "Environmental Engineering"],
  "Chemical Engineering": ["Chemical Reaction Engineering", "Mass Transfer", "Heat Transfer", "Process Control", "Thermodynamics", "Fluid Flow"],
  "Aerospace Engineering": ["Aerodynamics", "Flight Mechanics", "Aircraft Structures", "Propulsion", "Spacecraft Dynamics"],
  "Biomedical Engineering": ["Biomedical Instrumentation", "Biomechanics", "Medical Imaging", "Biomaterials", "Signal Processing"],
  "Industrial & Production Engineering": ["Operations Research", "Production Planning", "Quality Control", "Supply Chain Management", "Engineering Economics"],
  "Environmental Engineering": ["Water Treatment", "Air Pollution Control", "Solid Waste Management", "Environmental Impact Assessment"],
  "Automobile Engineering": ["Automotive Engines", "Vehicle Dynamics", "Automotive Electronics", "Vehicle Design"],
  "Marine Engineering": ["Marine Engines", "Naval Architecture", "Marine Electrical Systems", "Ship Stability"],
  "Mining Engineering": ["Mine Ventilation", "Rock Mechanics", "Mine Planning", "Mineral Processing"],
  "Metallurgical Engineering": ["Physical Metallurgy", "Extractive Metallurgy", "Materials Science", "Heat Treatment"],
  "Agricultural Engineering": ["Soil & Water Conservation", "Irrigation Engineering", "Farm Machinery", "Food Process Engineering"],
  "Petroleum Engineering": ["Reservoir Engineering", "Drilling Engineering", "Production Technology", "Petroleum Geology"],
} as const;

export const branchNames = Object.keys(engineeringBranches) as [keyof typeof engineeringBranches, ...(keyof typeof engineeringBranches)[]];
export const learningFormats = ["theory", "quiz", "exercise"] as const;
export const learningLevels = ["beginner", "intermediate", "advanced"] as const;

export const courseRequestSchema = z.object({
  branch: z.enum(branchNames),
  subject: z.string().min(1),
  topics: z.array(z.string().trim().min(2).max(120)).min(1, "Add at least one topic").max(8, "Use eight topics or fewer"),
  hours: z.coerce.number().int().min(1, "Use at least 1 hour").max(300, "Use 300 hours or less"),
  level: z.enum(learningLevels),
  formats: z.array(z.enum(learningFormats)).min(1, "Select at least one learning format"),
}).superRefine((data, ctx) => {
  if (!(engineeringBranches[data.branch] as readonly string[]).includes(data.subject)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["subject"], message: "Choose a subject from the selected branch." });
  }
});

export const generatedCourseSchema = z.object({
  title: z.string().min(3).max(100),
  overview: z.string().min(20).max(500),
  estimatedHours: z.number().positive().max(300),
  lessons: z.array(z.object({
    title: z.string().min(3).max(120),
    topic: z.string().min(2).max(120),
    type: z.enum(learningFormats),
    durationMinutes: z.number().int().min(10).max(180),
    objectives: z.array(z.string().min(3).max(160)).min(1).max(3),
  })).min(3).max(24),
});

export const lessonResourceSchema = z.object({
  kind: z.enum(["article", "video"]),
  title: z.string().min(3).max(200),
  url: z.string().url(),
  publisher: z.string().min(2).max(120),
  summary: z.string().min(20).max(600),
});
export const dynamicLessonSchema = z.object({
  resource: lessonResourceSchema,
  introduction: z.string().min(30).max(800),
  sections: z.array(z.object({ title: z.string().min(3).max(120), summary: z.string().min(30).max(1200) })).min(2).max(5),
  keyTakeaways: z.array(z.string().min(8).max(200)).min(3).max(6),
});
export const quizSchema = z.object({ questions: z.array(z.object({
  question: z.string().min(8).max(300),
  options: z.array(z.string().min(1).max(200)).length(4),
  correctOption: z.number().int().min(0).max(3),
  explanation: z.string().min(10).max(400),
  topic: z.string().min(2).max(120),
})).min(3).max(8) });

export type CourseRequest = z.infer<typeof courseRequestSchema>;
export type GeneratedCourse = z.infer<typeof generatedCourseSchema>;
export type DynamicLesson = z.infer<typeof dynamicLessonSchema>;
