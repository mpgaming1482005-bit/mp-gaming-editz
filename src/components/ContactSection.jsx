import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Instagram,
  Mail,
  MessageSquare,
  Send,
  Settings2,
  Youtube,
} from 'lucide-react';

const INITIAL_FORM = {
  name: '',
  email: '',
  topic: 'Video Editing Collaboration',
  message: '',
};

export default function ContactSection({ brand, contact }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [status, setStatus] = useState('idle'); // idle | submitting | sent | error
  const [feedback, setFeedback] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus('error');
      setFeedback('Please fill in your name, email, and message before sending.');
      return;
    }

    setStatus('submitting');
    setFeedback('');

    // Option 1: If a custom form endpoint (e.g. Formspree / Web3Forms) is configured
    if (contact.formEndpoint) {
      try {
        const res = await fetch(contact.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error('Submission failed');
        setStatus('sent');
        setFeedback('Your message has been delivered successfully!');
        setFormData(INITIAL_FORM);
        return;
      } catch {
        setStatus('error');
        setFeedback('Could not send via the configured endpoint. Please try reaching out on Instagram or YouTube.');
        return;
      }
    }

    // Option 2: If a contact email is configured in channelConfig.js, open mail client
    if (contact.email) {
      const subject = encodeURIComponent(`[MP GAMING EDITZ] ${formData.topic} - ${formData.name}`);
      const body = encodeURIComponent(
        `Name: ${formData.name}\nEmail: ${formData.email}\nTopic: ${formData.topic}\n\n${formData.message}`
      );
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
      setStatus('sent');
      setFeedback('Opening your email app with the prepared message.');
      setFormData(INITIAL_FORM);
      return;
    }

    // Option 3: No email/endpoint configured yet -> show clean confirmation & save draft notice
    setStatus('sent');
    setFeedback(
      'Message validated! Add your own email or form endpoint in src/data/channelConfig.js to route form submissions directly to your inbox.'
    );
    setFormData(INITIAL_FORM);
  };

  return (
    <section id="contact" className="relative px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <span className="font-heading inline-block rounded-full border border-rose-500/35 bg-rose-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.25em] text-rose-300">
            Get In Touch
          </span>
          <h2 className="font-display mt-4 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
            Let&apos;s <span className="neon-gradient-text">Collaborate</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            Have a gaming collab idea, editing request, or channel inquiry? Send a
            message below or reach out directly on Instagram &amp; YouTube.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Configurable Contact Info Panel */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55 }}
            className="glass-card flex flex-col justify-between rounded-3xl p-7 lg:col-span-5"
          >
            <div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                Contact Channels
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {contact.availabilityLabel}
              </p>

              <div className="mt-6 space-y-4">
                {/* Direct Configurable Email Slot */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-heading text-xs font-bold uppercase tracking-wider text-slate-400">
                        Business Email
                      </p>
                      {contact.email ? (
                        <a
                          href={`mailto:${contact.email}`}
                          className="mt-1 block truncate text-sm font-medium text-cyan-300 hover:underline"
                        >
                          {contact.email}
                        </a>
                      ) : (
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                          <Settings2 className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                          <span>
                            Configurable in <code className="text-cyan-300">channelConfig.js</code>
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Instagram Direct Link */}
                <a
                  href={brand.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-purple-400/50 hover:bg-purple-500/10"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                    <Instagram className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading text-xs font-bold uppercase tracking-wider text-slate-400">
                      Instagram DM
                    </p>
                    <p className="mt-0.5 truncate text-sm font-medium text-white">
                      @_mp_gaming_editz_0_0
                    </p>
                  </div>
                </a>

                {/* YouTube Link */}
                <a
                  href={brand.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-rose-400/50 hover:bg-rose-500/10"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                    <Youtube className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading text-xs font-bold uppercase tracking-wider text-slate-400">
                      YouTube Channel
                    </p>
                    <p className="mt-0.5 truncate text-sm font-medium text-white">
                      @mpgamingeditz2005
                    </p>
                  </div>
                </a>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-xs leading-relaxed text-slate-300">
              <span className="font-heading font-bold uppercase tracking-wider text-cyan-300">
                Note for Owner:{' '}
              </span>
              Update <code className="text-purple-300">contact.email</code> or{' '}
              <code className="text-purple-300">contact.formEndpoint</code> inside{' '}
              <code className="text-cyan-300">src/data/channelConfig.js</code> anytime.
            </div>
          </motion.div>

          {/* Message Form */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="glass-card rounded-3xl p-7 lg:col-span-7"
          >
            <div className="mb-6 flex items-center gap-2.5">
              <MessageSquare className="h-5 w-5 text-cyan-400" />
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">
                Send a Message
              </h3>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="font-heading mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-white/15 bg-[#0a0b14] px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="font-heading mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/15 bg-[#0a0b14] px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                />
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-topic"
                className="font-heading mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                Inquiry Type
              </label>
              <select
                id="contact-topic"
                name="topic"
                value={formData.topic}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/15 bg-[#0a0b14] px-4 py-3 text-sm text-white transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              >
                <option value="Video Editing Collaboration">Video Editing Collaboration</option>
                <option value="Gaming Montage / Highlight Request">Gaming Montage / Highlight Request</option>
                <option value="Channel Sponsorship / Promo">Channel Sponsorship / Promo</option>
                <option value="General Feedback">General Feedback</option>
              </select>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-message"
                className="font-heading mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                required
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell MP GAMING EDITZ about your project, edit style, or gaming collab..."
                className="w-full resize-none rounded-xl border border-white/15 bg-[#0a0b14] px-4 py-3 text-sm text-white placeholder-slate-500 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
              />
            </div>

            {feedback && (
              <div
                role="status"
                className={`mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                  status === 'error'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200'
                }`}
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="btn-neon-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wider text-white disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>{status === 'submitting' ? 'Sending...' : 'Send Message'}</span>
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
