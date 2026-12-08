export const educationProjects = {
  "dha-epa-aa-untuk-anak.html": { theme: "nutrition", description: "DHA, EPA, and AA explained through familiar foods and everyday family meals." },
  "perut-anak-sehat-moms-lebih-tenang.html": { theme: "gut", description: "What helps when a child has diarrhea, and where probiotics fit." },
  "rahasia-orang-yang-jarang-sakit.html": { theme: "sun", description: "Vitamin D, bone health, and what research can say about respiratory infections." },
};

export const educationFor = (project) => educationProjects[project.file.split("/").at(-1)];
