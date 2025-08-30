let selectedTemplate = 'classic';

function changeTemplate(t) {
  selectedTemplate = t;
  document.getElementById("preview").className = `preview-box ${selectedTemplate}`;
}

function generatePreview(data) {
  document.getElementById("preview-name").innerText = data.name;
  document.getElementById("preview-email").innerText = data.email;
  document.getElementById("preview-summary").innerText = data.summary;
  document.getElementById("preview-cert-summary").innerText = data.certificates;
  document.getElementById("preview-exp").innerText = data.experience;
  document.getElementById("preview-edu").innerText = data.education;
  document.getElementById("preview-skills").innerText = data.skills;
}

function uploadImage() {
  const file = document.getElementById("profile").files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const base64Image = e.target.result;
    const img = document.getElementById("profile-pic");
    img.src = base64Image;
    img.setAttribute("data-base64", base64Image);
  };
  reader.readAsDataURL(file);
}

function previewCertificates() {
  const files = document.getElementById("certificates").files;
  const previewContainer = document.getElementById("preview-certs");
  previewContainer.innerHTML = "";

  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = document.createElement("img");
      img.src = e.target.result;
      img.classList.add("cert-img");
      previewContainer.appendChild(img);
    };
    reader.readAsDataURL(file);
  });
}

function downloadPDF() {
  const profileImg = document.getElementById("profile-pic");
  const base64 = profileImg.getAttribute("data-base64");

  if (!base64) {
    alert("Please upload a profile photo before downloading your resume.");
    return;
  }

  const data = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    summary: document.getElementById("summary").value,
    certificates: document.getElementById("cert-summary")?.value || '',
    experience: document.getElementById("experience").value,
    education: document.getElementById("education").value,
    skills: document.getElementById("skills").value
  };

  generatePreview(data);

  const preview = document.getElementById("preview");
  const clone = preview.cloneNode(true);
  clone.className = `preview-box ${selectedTemplate}`;

  const originalStyles = getComputedStyle(preview);
  clone.style.backgroundColor = originalStyles.backgroundColor;
  clone.style.color = originalStyles.color;
  clone.style.padding = "30px";
  clone.style.width = "750px";
  clone.style.minHeight = "750px";
  clone.style.boxSizing = "border-box";

  const certPreview = document.getElementById("preview-certs");
  const certClone = clone.querySelector("#preview-certs");
  if (certClone && certPreview) {
    certClone.innerHTML = certPreview.innerHTML;
  }

  const clonedImg = clone.querySelector("img#profile-pic");
  if (clonedImg && base64) {
    clonedImg.src = base64;
  }

  const styleTag = document.createElement("style");
  styleTag.textContent = Array.from(document.styleSheets).map(sheet => {
    try {
      return Array.from(sheet.cssRules).map(rule => rule.cssText).join('\n');
    } catch (e) {
      return '';
    }
  }).join('\n');
  clone.prepend(styleTag);

  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.top = "-9999px";
  wrapper.style.left = "-9999px";
  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  html2pdf()
    .set({
      margin: [10, 10, 10, 10],
      filename: "resume.pdf",
      image: { type: "jpeg", quality: 1 },
      html2canvas: {
        scale: 2,
        scrollY: 0,
        useCORS: true,
        backgroundColor: null
      },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" }
    })
    .from(clone)
    .save()
    .then(() => {
      document.body.removeChild(wrapper);
    });
}

function saveResume() {
  const data = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    summary: document.getElementById("summary").value,
    template: selectedTemplate,
    certificates: document.getElementById("cert-summary")?.value || '',
    experience: document.getElementById("experience").value,
    education: document.getElementById("education").value,
    skills: document.getElementById("skills").value
  };

  generatePreview(data);

  localStorage.setItem("resumeData", JSON.stringify(data));
  alert("Resume saved locally on your browser!");
}

/* =========================
   SMART SUGGESTIONS
========================= */
const ROLE_SUGGESTIONS = {
  developer: {
    template: 'tech',
    skills: ['JavaScript', 'React', 'Node.js'],
    tips: ['Show projects on GitHub', 'Quantify impact', 'Mention tools like Docker/Postman']
  },
  designer: {
    template: 'elegant',
    skills: ['Figma', 'Wireframing', 'Prototyping'],
    tips: ['Link to portfolio', 'Highlight outcomes', 'Show process']
  },
  analyst: {
    template: 'minimalist',
    skills: ['SQL', 'Python', 'Power BI'],
    tips: ['Quantify insights', 'Include dashboards', 'Mention tools']
  },
  teacher: {
    template: 'classic',
    skills: ['Curriculum Planning', 'Classroom Management'],
    tips: ['Add certifications', 'Mention outcomes', 'Leadership roles']
  },
  pm: {
    template: 'modern',
    skills: ['Roadmapping', 'Agile/Scrum'],
    tips: ['Show business impact', 'Cross-functional leadership', 'Lifecycle experience']
  },
  marketer: {
    template: 'creative',
    skills: ['SEO/SEM', 'Content Strategy'],
    tips: ['Add campaign metrics', 'Channel expertise', 'Standout campaigns']
  }
};

function showSuggestions() {
  const role = document.getElementById("role-select").value;
  const box = document.getElementById("suggestion-box");

  if (!role) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }

  const data = ROLE_SUGGESTIONS[role];
  box.classList.remove("hidden");
  box.innerHTML = `
    <h2>${role.charAt(0).toUpperCase() + role.slice(1)}</h2>
    <p><strong>Best Template:</strong> ${data.template}</p>
    <p><strong>Key Skills:</strong> ${data.skills.join(", ")}</p>
    <ul>${data.tips.map(t => `<li>${t}</li>`).join("")}</ul>
    <div class="smart-actions">
      <a class="btn" href="builder.html?template=${encodeURIComponent(data.template)}">Use This Template</a>
      <button class="btn btn-outline" onclick="applySmartPrefill('${role}')">Prefill Builder</button>
      <button class="btn" onclick="applyCoverLetter('${role}')">Use These Suggestions to Create a Cover Letter</button>
    </div>
  `;
}

function applySmartPrefill(role) {
  const data = ROLE_SUGGESTIONS[role];
  if (!data) return;
  const prefill = {
    summary: `Results-driven ${role} with strengths in ${data.skills.join(', ')}.`,
    skills: data.skills.join(', ')
  };
  localStorage.setItem('prefillResume', JSON.stringify(prefill));
  alert('Suggestions saved! Open the Builder to see them prefilled.');
}

document.addEventListener('DOMContentLoaded', () => {
  const isBuilder = window.location.pathname.endsWith('builder.html');
  if (isBuilder) {
    try {
      const raw = localStorage.getItem('prefillResume');
      if (raw) {
        const pf = JSON.parse(raw);
        if (pf.summary) document.getElementById('summary').value = pf.summary;
        if (pf.skills) document.getElementById('skills').value = pf.skills;
      }
      const params = new URLSearchParams(window.location.search);
      const t = params.get('template');
      if (t) changeTemplate(t);
    } catch (e) {}
  }
});

/* =========================
   COVER LETTER SYSTEM (Cleaned)
========================= */
document.addEventListener("DOMContentLoaded", () => {
  const coverInput = document.getElementById("cover-input");
  const coverText = document.getElementById("cover-text");
  const coverRole = document.getElementById("cover-role");

  const params = new URLSearchParams(window.location.search);
  const role = params.get("role");
  if (role && ROLE_SUGGESTIONS[role]) {
    const data = ROLE_SUGGESTIONS[role];
    const draft  = `Dear Hiring Manager,

I am excited to apply for the ${role} position at your company. With my background in ${data.skills.join(', ')}, I bring a strong foundation of technical expertise and a commitment to excellence that I believe will allow me to make a meaningful contribution to your team.

In my previous roles, I have gained hands-on experience in applying these skills to deliver impactful outcomes. I have successfully worked on projects where I ${data.tips[0].toLowerCase()}, as well as initiatives where I ${data.tips[1].toLowerCase()}. These experiences have not only strengthened my problem-solving abilities but also helped me develop a results-driven mindset.

Beyond my technical abilities, I pride myself on being a collaborative team player, a quick learner, and someone who thrives in fast-paced, dynamic environments. I am particularly drawn to your company’s innovative approach and dedication to driving measurable impact, values that align closely with my own career goals.

I am confident that my skills in ${data.skills[0]} and ${data.skills[1]} will allow me to contribute effectively to your ongoing projects and deliver value from day one. I would welcome the opportunity to further discuss how my background and enthusiasm align with your team’s needs.

Thank you for considering my application. I look forward to the possibility of contributing to your organization’s success.

Sincerely,
[Your Name]`;


    coverRole.innerText = role.charAt(0).toUpperCase() + role.slice(1);
    coverText.innerText = draft;
    if (coverInput) coverInput.value = draft;
  }

  if (coverInput && coverText) {
    coverInput.addEventListener("input", () => {
      coverText.innerText = coverInput.value.trim() || "Your cover letter will appear here...";
    });
  }

  window.downloadCoverLetter = function () {
    const coverBox = document.getElementById("cover-letter-box");

    if (!coverBox || !coverText.innerText.trim()) {
      alert("Please write something before downloading!");
      return;
    }

    html2pdf()
      .set({
        margin: 20,
        filename: "cover-letter.pdf",
        image: { type: "jpeg", quality: 1 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#fff" },
        jsPDF: { unit: "pt", format: "a4", orientation: "portrait" }
      })
      .from(coverBox)
      .save();
  };
});

function applyCoverLetter(role) {
  window.location.href = `cover.html?role=${role}`;
}
function downloadWithJsPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Get text from textarea
  const text = document.getElementById("cover-input").value || "No text provided.";

  // Format text into PDF
  doc.setFont("times", "normal");
  doc.setFontSize(12);
  doc.text(text, 20, 30, { maxWidth: 170 }); // wraps text inside A4 page

  // Save PDF
  doc.save("cover-letter.pdf");
}
