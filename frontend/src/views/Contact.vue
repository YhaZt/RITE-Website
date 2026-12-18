<template>
  <main id="main-content" tabindex="-1" class="ed-main">
    <PageHero
      index="07"
      eyebrow="Contact"
      title="Talk to the"
      accent="institute"
      lede="We support research, publication and technology-transfer goals. Reach out for inquiries, consultations or collaborative ventures."
    />

    <section class="ed-band">
      <div class="ed-wrap">
        <div class="sheet">
          <section class="sheet__details">
            <p class="ed-kicker kicker-light">Direct lines</p>

            <ul class="lines">
              <li class="line">
                <span class="line__label">Email</span>
                <a :href="`mailto:${contactInfo.email}`" class="line__value">{{ contactInfo.email }}</a>
              </li>
              <li class="line">
                <span class="line__label">Phone</span>
                <a :href="`tel:${contactInfo.phone}`" class="line__value">{{ contactInfo.phone }}</a>
              </li>
              <li class="line">
                <span class="line__label">Office</span>
                <span class="line__value line__value--static">{{ contactInfo.location }}</span>
              </li>
            </ul>

            <p class="details__note">
              Office hours: Monday to Friday, 08:00–17:00. For urgent ethics or publication matters,
              include the project reference in your subject line.
            </p>
          </section>

          <section class="sheet__form">
            <h2 class="form__title">Send us a message</h2>
            <p class="form__note">Fill in the form and our team will reply shortly.</p>

            <form class="form" @submit.prevent="handleSubmit">
              <label class="field">
                <span class="field__label">Full name</span>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  autocomplete="name"
                  required
                  placeholder="Enter your name"
                  class="rite-input"
                />
              </label>

              <label class="field">
                <span class="field__label">Email address</span>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  autocomplete="email"
                  required
                  placeholder="Enter your email"
                  class="rite-input"
                />
              </label>

              <label class="field">
                <span class="field__label">Message</span>
                <textarea
                  id="message"
                  v-model="form.message"
                  required
                  rows="5"
                  placeholder="Write your inquiry here..."
                  class="rite-textarea"
                ></textarea>
              </label>

              <div class="form__foot">
                <button type="submit" class="rite-btn rite-btn-primary" :disabled="submitting">
                  {{ submitting ? 'Sending…' : 'Send message' }}
                  <span aria-hidden="true">→</span>
                </button>

                <p v-if="submitError" class="rite-error-text" role="alert">{{ submitError }}</p>
                <p v-if="submitSuccess" class="form__success" role="status">
                  Message sent — thank you for reaching out.
                </p>
              </div>
            </form>
          </section>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref, reactive } from "vue";
import { contactInfo } from "@/data/siteData";
import { contactService } from "@/services/contactService";
import PageHero from "@/components/PageHero.vue";

const form = reactive({
  name: "",
  email: "",
  subject: "",
  message: ""
});

const submitting = ref(false);
const submitSuccess = ref(false);
const submitError = ref("");

const handleSubmit = async () => {
  submitting.value = true;
  submitSuccess.value = false;
  submitError.value = "";

  try {
    await contactService.submit(form);
    submitSuccess.value = true;
    form.name = "";
    form.email = "";
    form.subject = "";
    form.message = "";
    setTimeout(() => {
      submitSuccess.value = false;
    }, 4000);
  } catch (_e) {
    submitError.value = "We could not send your message. Please try again or email us directly.";
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped>
.sheet {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: 1px;
  background: var(--rule);
  border: 1px solid var(--rule);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.sheet__details {
  background: var(--rite-green-950);
  color: #ffffff;
  padding: clamp(1.75rem, 4vw, 3rem);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.kicker-light {
  color: rgba(255, 255, 255, 0.55);
  margin: 0;
}

.kicker-light::after {
  background: rgba(255, 255, 255, 0.22);
}

.lines {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.line {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding-block: 1rem;
  border-bottom: 1px solid var(--rule-light);
}

.line:first-child {
  border-top: 1px solid var(--rule-light);
}

.line__label {
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
}

.line__value {
  font-family: var(--font-heading);
  font-size: clamp(1rem, 1.8vw, 1.2rem);
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.45;
  color: var(--accent-lime);
  text-decoration: none;
  overflow-wrap: anywhere;
}

a.line__value:hover {
  text-decoration: underline;
}

.line__value--static {
  color: #ffffff;
  font-weight: 500;
}

.details__note {
  margin: auto 0 0;
  font-size: var(--text-sm);
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.6);
  max-width: 40ch;
}

.sheet__form {
  background: var(--color-surface);
  padding: clamp(1.75rem, 4vw, 3rem);
}

.form__title {
  margin: 0 0 0.35rem;
  font-size: var(--text-xl);
  letter-spacing: -0.03em;
}

.form__note {
  margin: 0 0 1.75rem;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.field__label {
  font-family: var(--font-heading);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-text-subtle);
}

.form__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  margin-top: 0.5rem;
}

.form__success {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-success);
}

@media (max-width: 860px) {
  .sheet {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
