<template>
  <main id="main-content" tabindex="-1" class="pub-printing-page">
    <!-- Hero Banner -->
    <section class="page-hero">
      <div class="hero-grid">
        <div class="hero-content">
          <span class="hero-tag">RITE Services</span>
          <h1 class="hero-title">Publication &amp; Printing Unit</h1>
          <p class="hero-desc">
            The Publication and Printing Unit supports the dissemination of scholarly work through high-quality publishing, layout, copyediting, and printing services that meet rigorous academic and institutional standards.
          </p>
          <button @click="showModal = true" class="btn-hero-action">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            Request Printing &amp; Submit Manuscript
          </button>
        </div>
        <aside class="hero-panel" aria-label="What this unit handles">
          <h2 class="hero-panel-title">What we handle</h2>
          <ul class="hero-panel-list">
            <li>Journal &amp; manuscript publishing</li>
            <li>Copyediting &amp; proofreading</li>
            <li>Layout &amp; graphic design</li>
            <li>Institutional printing</li>
            <li>DOI &amp; open-access indexing</li>
          </ul>
        </aside>
      </div>
    </section>

    <!-- Services -->
    <section class="services-section">
      <header class="section-head">
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="#094A25" stroke-width="2" fill="none" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
        <div>
          <h2>Dissemination &amp; Publishing Services</h2>
          <p class="section-sub">
            Peer-reviewed journal support, professional printing, aesthetic layout, and open-access assistance so your research reaches the widest possible audience.
          </p>
        </div>
      </header>

      <div class="key-deliverables">
        <article class="deliverable-item">
          <span class="bullet-check"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
          <div>
            <h3>Peer-Reviewed Journals</h3>
            <p>Ensuring compliance with international citation standards and scholarly index formats.</p>
          </div>
        </article>
        <article class="deliverable-item">
          <span class="bullet-check"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
          <div>
            <h3>Layout &amp; Graphic Design</h3>
            <p>Polishing research papers, brochures, newsletters, and reports for professional presentation.</p>
          </div>
        </article>
        <article class="deliverable-item">
          <span class="bullet-check"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg></span>
          <div>
            <h3>Open-Access Dissemination</h3>
            <p>Support for digital indexing, DOI registration, and repository archiving.</p>
          </div>
        </article>
      </div>
    </section>

    <!-- How it works -->
    <section class="process-section" aria-label="How to submit">
      <h2 class="process-title">How a submission works</h2>
      <ol class="process-steps">
        <li>
          <span class="step-num">1</span>
          <h3>Submit your request</h3>
          <p>Send your manuscript or printing brief with the required specifications through the form.</p>
        </li>
        <li>
          <span class="step-num">2</span>
          <h3>Review &amp; coordination</h3>
          <p>The unit assesses scope, confirms format requirements, and advises on timeline.</p>
        </li>
        <li>
          <span class="step-num">3</span>
          <h3>Production &amp; release</h3>
          <p>Editing, layout, printing, or indexing is completed and the final output is delivered.</p>
        </li>
      </ol>
    </section>

    <!-- POPUP MODAL / SLIDE-OVER FORM -->
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h3 style="color:#ffffff !important; margin:0;">Submit Manuscript / Printing Request</h3>
            <p style="color:#a7f3d0 !important; margin:0.2rem 0 0 0;">Direct submission to Publication &amp; Printing Unit</p>
          </div>
          <button @click="showModal = false" class="modal-close-btn">✕</button>
        </div>

        <form @submit.prevent="handleSubmission" class="sub-form">
          <div v-if="submitSuccess" class="alert-success">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none" style="margin-right:6px; vertical-align:middle;"><polyline points="20 6 9 17 4 12"></polyline></svg> Your publication request and manuscript file have been submitted successfully!
          </div>
          <div v-if="submitError" class="alert-error">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none" style="margin-right:6px; vertical-align:middle;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> {{ submitError }}
          </div>

          <div class="form-row-2">
            <div class="input-group">
              <label>Author / Requestor Name *</label>
              <input v-model="subForm.sender_name" required type="text" placeholder="e.g. Prof. Maria Santos" />
            </div>
            <div class="input-group">
              <label>Email Address *</label>
              <input v-model="subForm.email" required type="email" placeholder="e.g. author@minsu.edu.ph" />
            </div>
          </div>

          <div class="form-row-2">
            <div class="input-group">
              <label>Contact Phone</label>
              <input v-model="subForm.phone" type="text" placeholder="e.g. +63 912 345 6789" />
            </div>
            <div class="input-group">
              <label>Service Dropdown *</label>
              <select v-model="subForm.subject" required>
                <option value="Journal Manuscript Submission">Journal Manuscript Submission</option>
                <option value="Layout & Copyediting Service">Layout &amp; Copyediting Service</option>
                <option value="Institutional Printing Request">Institutional Printing Request</option>
                <option value="DOI & Open Access Indexing">DOI &amp; Open Access Indexing</option>
              </select>
            </div>
          </div>

          <div class="input-group">
            <label>Manuscript Notes / Printing Specifications *</label>
            <textarea v-model="subForm.message" required rows="3" placeholder="Specify paper title, target journal, printing copies, dimensions, or layout notes..."></textarea>
          </div>

          <div class="input-group">
            <label>Attach Manuscript / Draft File (PDF, DOCX, ZIP, Max 10MB)</label>
            <input type="file" @change="handleFileUpload" class="file-input" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" />
          </div>

          <div class="modal-footer-btns">
            <button type="button" @click="showModal = false" class="btn-cancel">Cancel</button>
            <button type="submit" :disabled="isSubmitting" class="btn-submit">
              {{ isSubmitting ? 'Submitting...' : 'Send Application & File' }}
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
  subject: "Journal Manuscript Submission",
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
    fd.append("target_unit", "publication-printing");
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
    subForm.value = { sender_name: "", email: "", phone: "", subject: "Journal Manuscript Submission", message: "" };
    selectedFile.value = null;
    setTimeout(() => { showModal.value = false; submitSuccess.value = false; }, 2500);
  } catch (err) {
    submitError.value = err.response?.data?.message || "Failed to submit request.";
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.pub-printing-page {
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

/* ---- Services ---- */
.services-section { margin-bottom: 3rem; }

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

.key-deliverables { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; }
.deliverable-item { display: flex; gap: 1rem; align-items: flex-start; background: #ffffff; padding: 1.5rem; border-radius: 14px; border: 1px solid #e8efe9; box-shadow: 0 1px 3px rgba(5,48,24,0.04); }
.bullet-check { background: #dcfce7; color: #059669; width: 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.deliverable-item h3 { margin: 0 0 0.35rem 0; font-size: 1.02rem; color: #0f172a; font-weight: 800; }
.deliverable-item p { margin: 0; font-size: 0.9rem; color: #64748b; line-height: 1.5; }

/* ---- Process ---- */
.process-section {
  background: #ffffff;
  border: 1px solid #e8efe9;
  border-radius: 18px;
  padding: 2.25rem 2.5rem;
}
.process-title { font-family: 'Outfit', sans-serif; font-size: 1.4rem; font-weight: 800; color: #053018; margin: 0 0 1.75rem 0; }
.process-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.75rem; counter-reset: step; }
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
  .pub-printing-page { padding: 2rem 1.1rem 3rem; }
  .page-hero { padding: 2.25rem 1.5rem; }
  .btn-hero-action { width: 100%; justify-content: center; }
  .process-section { padding: 1.75rem 1.4rem; }
  .form-row-2 { grid-template-columns: 1fr; }
}
</style>
