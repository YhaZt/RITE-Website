<template>
  <main id="main-content" tabindex="-1" class="research-unit-page">
    <!-- Hero Banner -->
    <section class="page-hero">
      <div class="hero-grid">
        <div class="hero-content">
          <span class="hero-tag">RITE Services</span>
          <h1 class="hero-title">Research Unit</h1>
          <p class="hero-desc">
            The Research Unit drives scientific inquiry, builds institutional research capability, and manages funding portfolios to address key local, regional, and national development agendas.
          </p>
          <button @click="showModal = true" class="btn-hero-action">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M10 2v7.31L4.75 20.25A2 2 0 0 0 6.46 23h11.08a2 2 0 0 0 1.71-2.75L14 9.31V2"></path></svg>
            Submit Proposal &amp; Request Grant Assistance
          </button>
        </div>
        <aside class="hero-panel" aria-label="How the unit supports researchers">
          <h2 class="hero-panel-title">How we support you</h2>
          <ul class="hero-panel-list">
            <li>Proposal review &amp; refinement</li>
            <li>Grant &amp; funding assistance</li>
            <li>Ethics &amp; pre-review consultation</li>
            <li>Data analysis &amp; statistics</li>
            <li>Capability-building workshops</li>
          </ul>
        </aside>
      </div>
    </section>

    <!-- Focus areas -->
    <section class="details-section">
      <header class="section-head">
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="#094A25" stroke-width="2" fill="none" aria-hidden="true"><path d="M10 2v7.31L4.75 20.25A2 2 0 0 0 6.46 23h11.08a2 2 0 0 0 1.71-2.75L14 9.31V2"></path><path d="M8.5 2h7"></path><path d="M7 16h10"></path></svg>
        <div>
          <h2>Scientific Development &amp; Focus</h2>
          <p class="section-sub">
            We orchestrate faculty and student research, organize capability training, and secure external financing and partnerships to elevate MinSU's academic standing.
          </p>
        </div>
      </header>

      <div class="key-objectives">
        <article class="objective-card">
          <span class="obj-num">01</span>
          <h3>Applied Inquiry</h3>
          <p>Promoting practical solutions in agriculture, engineering, social sciences, and marine biology.</p>
        </article>
        <article class="objective-card">
          <span class="obj-num">02</span>
          <h3>Capability Building</h3>
          <p>Workshops on data science, citation indexes, prior art research, and technical writing.</p>
        </article>
        <article class="objective-card">
          <span class="obj-num">03</span>
          <h3>Strategic Grants</h3>
          <p>Coordinating national and international funding opportunities (DOST, CHED, DA-BAR).</p>
        </article>
      </div>
    </section>

    <!-- How it works -->
    <section class="process-section" aria-label="How to submit a proposal">
      <h2 class="process-title">From proposal to funded project</h2>
      <ol class="process-steps">
        <li>
          <span class="step-num">1</span>
          <h3>Submit your proposal</h3>
          <p>Share your abstract, methodology, and the funding agency you are targeting through the form.</p>
        </li>
        <li>
          <span class="step-num">2</span>
          <h3>Review &amp; consultation</h3>
          <p>The unit reviews the proposal, advises on ethics clearance, and refines the research design.</p>
        </li>
        <li>
          <span class="step-num">3</span>
          <h3>Grant coordination</h3>
          <p>We help package and endorse the proposal to DOST, CHED, DA-BAR, or partner funders.</p>
        </li>
      </ol>
    </section>

    <!-- POPUP MODAL / SLIDE-OVER FORM -->
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h3 style="color:#ffffff !important; margin:0;">Submit Research Proposal / Grant Request</h3>
            <p style="color:#a7f3d0 !important; margin:0.2rem 0 0 0;">Direct application to the Research Unit</p>
          </div>
          <button @click="showModal = false" class="modal-close-btn">✕</button>
        </div>

        <form @submit.prevent="handleSubmission" class="sub-form">
          <div v-if="submitSuccess" class="alert-success">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none" style="margin-right:6px; vertical-align:middle;"><polyline points="20 6 9 17 4 12"></polyline></svg> Your research proposal and file have been submitted successfully to the Research Unit!
          </div>
          <div v-if="submitError" class="alert-error">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none" style="margin-right:6px; vertical-align:middle;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> {{ submitError }}
          </div>

          <div class="form-row-2">
            <div class="input-group">
              <label>Lead Researcher / Author *</label>
              <input v-model="subForm.sender_name" required type="text" placeholder="e.g. Engr. Maria Ramos" />
            </div>
            <div class="input-group">
              <label>Email Address *</label>
              <input v-model="subForm.email" required type="email" placeholder="e.g. researcher@minsu.edu.ph" />
            </div>
          </div>

          <div class="form-row-2">
            <div class="input-group">
              <label>Contact Phone</label>
              <input v-model="subForm.phone" type="text" placeholder="e.g. +63 912 345 6789" />
            </div>
            <div class="input-group">
              <label>Service Area Dropdown *</label>
              <select v-model="subForm.subject" required>
                <option value="Research Proposal Review">Research Proposal Review</option>
                <option value="Grant & Funding Assistance">Grant &amp; Funding Assistance</option>
                <option value="Ethics & Pre-Review Consultation">Ethics &amp; Pre-Review Consultation</option>
                <option value="Data Analysis & Statistical Support">Data Analysis &amp; Statistical Support</option>
              </select>
            </div>
          </div>

          <div class="input-group">
            <label>Proposal Abstract / Research Summary *</label>
            <textarea v-model="subForm.message" required rows="3" placeholder="Briefly summarize your research objectives, methodology, timeline, or funding agency targeted..."></textarea>
          </div>

          <div class="input-group">
            <label>Attach Proposal Document / Capsule File (PDF, DOCX, ZIP, Max 10MB)</label>
            <input type="file" @change="handleFileUpload" class="file-input" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" />
          </div>

          <div class="modal-footer-btns">
            <button type="button" @click="showModal = false" class="btn-cancel">Cancel</button>
            <button type="submit" :disabled="isSubmitting" class="btn-submit">
              {{ isSubmitting ? 'Submitting...' : 'Send Proposal for Review' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from "vue";
import { submissionService } from "@/services/submissionService";

const showModal = ref(false);
const subForm = ref({
  sender_name: "",
  email: "",
  phone: "",
  subject: "Research Proposal Review",
  message: "",
});
const selectedFile = ref(null);
const isSubmitting = ref(false);
const submitSuccess = ref(false);
const submitError = ref("");

const handleFileUpload = (e) => {
  if (e.target.files && e.target.files[0]) {
    selectedFile.value = e.target.files[0];
  }
};

const handleSubmission = async () => {
  isSubmitting.value = true;
  submitSuccess.value = false;
  submitError.value = "";

  try {
    const fd = new FormData();
    fd.append("target_unit", "research-unit");
    fd.append("sender_name", subForm.value.sender_name);
    fd.append("email", subForm.value.email);
    fd.append("phone", subForm.value.phone);
    fd.append("subject", subForm.value.subject);
    fd.append("message", subForm.value.message);
    if (selectedFile.value) {
      fd.append("attachment", selectedFile.value);
    }

    await submissionService.submit(fd);
    submitSuccess.value = true;
    subForm.value = { sender_name: "", email: "", phone: "", subject: "Research Proposal Review", message: "" };
    selectedFile.value = null;
    setTimeout(() => { showModal.value = false; submitSuccess.value = false; }, 2500);
  } catch (err) {
    submitError.value = err.response?.data?.message || "Failed to submit proposal.";
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.research-unit-page {
  padding: 1rem 1rem 1rem;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

/* ---- Hero ---- */
.page-hero {
  background: linear-gradient(135deg, #053018 0%, #0d5e32 60%, #0f7a40 100%);
  color: white;
  padding: 3rem 3rem;
  margin-bottom: 2.5rem;
  box-shadow: 0 18px 40px -20px rgba(5, 48, 24, 0.45);
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.4fr 0.85fr;
  gap: 2.5rem;
  align-items: center;
}

.hero-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.1rem;
}

.hero-tag {
  background: rgba(255, 255, 255, 0.12);
  color: #a7f3d0;
  font-size: 0.75rem;
  font-weight: 800;
  padding: 0.4rem 1rem;
  border-radius: 999px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
}

.hero-title {
  font-family: 'Outfit', sans-serif;
  font-size: clamp(2.1rem, 4.5vw, 3rem);
  font-weight: 900;
  margin: 0;
  line-height: 1.12;
  max-inline-size: 15ch;
  text-wrap: balance;
  color: #ffffff !important;
}

.hero-desc {
  font-size: 1.02rem;
  line-height: 1.65;
  color: #e6f4ec !important;
  margin: 0;
  max-width: 54ch;
}

.btn-hero-action {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  background: #ffffff;
  color: #053018;
  border: none;
  padding: 0.85rem 1.8rem;
  border-radius: 12px;
  font-family: 'Outfit', sans-serif;
  font-weight: 800;
  font-size: 0.98rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  margin-top: 0.4rem;
  box-shadow: 0 8px 20px rgba(0,0,0,0.18);
}

.btn-hero-action:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(0,0,0,0.24);
}

.hero-panel {
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 16px;
  padding: 1.6rem 1.75rem;
}

.hero-panel-title {
  font-family: 'Outfit', sans-serif;
  font-size: 0.78rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1.4px;
  color: #a7f3d0 !important;
  margin: 0 0 1rem 0;
}

.hero-panel-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.hero-panel-list li {
  position: relative;
  padding-left: 1.5rem;
  font-size: 0.95rem;
  color: #f1f5f9;
  line-height: 1.4;
}

.hero-panel-list li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.45em;
  width: 7px;
  height: 7px;
  border-radius: 2px;
  background: #34d399;
}

/* ---- Focus areas ---- */
.details-section { margin-bottom: 3rem; }

.section-head {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  margin-bottom: 1.75rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid #e2e8f0;
}
.section-head > svg { flex-shrink: 0; margin-top: 0.2rem; }
.section-head h2 { font-family: 'Outfit', sans-serif; font-size: 1.7rem; font-weight: 800; color: #053018; margin: 0 0 0.4rem 0; }
.section-sub { font-size: 1rem; line-height: 1.6; color: #475569; margin: 0; max-width: 70ch; }

.key-objectives { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; }
.objective-card { background: #ffffff; padding: 1.5rem; border-radius: 14px; border: 1px solid #e8efe9; box-shadow: 0 1px 3px rgba(5,48,24,0.04); display: flex; flex-direction: column; gap: 0.4rem; border-top: 3px solid #0f7a40; }
.obj-num { font-family: 'Outfit', sans-serif; font-size: 1.1rem; font-weight: 900; color: #0f7a40; }
.objective-card h3 { margin: 0; font-size: 1.02rem; color: #0f172a; font-weight: 800; }
.objective-card p { margin: 0; font-size: 0.9rem; color: #64748b; line-height: 1.5; }

/* ---- Process ---- */
.process-section {
  background: #ffffff;
  border: 1px solid #e8efe9;
  border-radius: 18px;
  padding: 2.25rem 2.5rem;
}
.process-title { font-family: 'Outfit', sans-serif; font-size: 1.4rem; font-weight: 800; color: #053018; margin: 0 0 1.75rem 0; }
.process-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.75rem; }
.process-steps li { position: relative; }
.step-num { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 10px; background: #053018; color: #fff; font-family: 'Outfit', sans-serif; font-weight: 800; margin-bottom: 0.75rem; }
.process-steps h3 { font-size: 1.02rem; font-weight: 800; color: #0f172a; margin: 0 0 0.4rem 0; }
.process-steps p { font-size: 0.9rem; color: #64748b; line-height: 1.55; margin: 0; }

/* MODAL POPUP STYLING */
.modal-overlay {
  position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 99999; padding: 1.5rem; box-sizing: border-box;
}

.modal-card {
  background: #ffffff; width: 100%; max-width: 650px; border-radius: 28px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); animation: popIn 0.3s ease; max-height: 90vh; overflow-y: auto; text-align: left;
}

@keyframes popIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }

.modal-header {
  background: linear-gradient(135deg, #053018, #094A25); color: #ffffff !important; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center;
}
.modal-header h3 { margin: 0; font-family: 'Outfit', sans-serif; font-size: 1.35rem; font-weight: 800; color: #ffffff !important; text-shadow: 0 1px 4px rgba(0,0,0,0.4); }
.modal-header p { margin: 0.2rem 0 0 0; font-size: 0.9rem; color: #a7f3d0 !important; font-weight: 600; }
.modal-close-btn { background: rgba(255,255,255,0.15); border: none; color: white; width: 32px; height: 32px; border-radius: 50%; font-size: 1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; }

.sub-form { padding: 2rem; display: flex; flex-direction: column; gap: 1.25rem; }
.alert-success { background: #dcfce7; color: #166534; padding: 1rem; border-radius: 12px; font-weight: 700; }
.alert-error { background: #fee2e2; color: #991b1b; padding: 1rem; border-radius: 12px; font-weight: 700; }

.form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
.input-group { display: flex; flex-direction: column; gap: 0.4rem; }
.input-group label { font-weight: 700; font-size: 0.85rem; color: #334155; }
.input-group input, .input-group select, .input-group textarea {
  width: 100%; padding: 0.75rem 1rem; border-radius: 12px; border: 1px solid #cbd5e1; font-family: inherit; font-size: 0.95rem; outline: none; box-sizing: border-box;
}
.input-group input:focus, .input-group select:focus, .input-group textarea:focus { border-color: #094A25; box-shadow: 0 0 0 3px rgba(9, 74, 37, 0.12); }
.file-input { background: #f8fafc; padding: 0.5rem !important; }

.modal-footer-btns { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; }
.btn-cancel { background: #f1f5f9; color: #475569; border: none; padding: 0.8rem 1.5rem; border-radius: 999px; font-weight: 700; cursor: pointer; }
.btn-submit { background: #094A25; color: white; border: none; padding: 0.8rem 1.8rem; border-radius: 999px; font-family: 'Outfit', sans-serif; font-weight: 800; cursor: pointer; }

@media (max-width: 900px) {
  .hero-grid { grid-template-columns: 1fr; gap: 1.75rem; }
  .hero-panel { order: 2; }
}

@media (max-width: 768px) {
  .research-unit-page { padding: 2rem 1.1rem 3rem; }
  .page-hero { padding: 2.25rem 1.5rem; }
  .btn-hero-action { width: 100%; justify-content: center; }
  .process-section { padding: 1.75rem 1.4rem; }
  .form-row-2 { grid-template-columns: 1fr; }
}
</style>
