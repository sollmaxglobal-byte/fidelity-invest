import { useEffect, useMemo, useState } from "react";
import { Loader2, Mail, RotateCcw, Save, Send, Server } from "lucide-react";
import { toast } from "sonner";
import { TechLabel } from "@/components/store/Brand";
import { dbUntyped } from "@/integrations/supabase/untyped";
import { sendEmail } from "@/lib/email-client";
import { useSiteSettings } from "@/lib/site-content";
import {
  buildOrderEmailVariables,
  emailVariableHints,
  loadOrderTemplates,
  orderEmailTemplates,
  renderEmail,
  resetOrderTemplate,
  saveOrderTemplate,
  templateKeyForStatus,
  type OrderEmailTemplate,
  type OrderForEmail,
} from "@/lib/email-templates";
import {
  emptyEmailSettings,
  loadEmailSettings,
  saveEmailSettings,
  type EmailSettings,
} from "@/lib/email-settings";

type OrderRow = OrderForEmail & { id: string };

function Card({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: typeof Mail;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-4 border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-cyan" />
        <TechLabel>{title}</TechLabel>
      </div>
      <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-slate-500">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Labeled({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}

export function Emails() {
  const site = useSiteSettings();

  /* Templates */
  const [templates, setTemplates] = useState<OrderEmailTemplate[]>(orderEmailTemplates);
  const [overrides, setOverrides] = useState<Set<string>>(new Set());
  const [templateError, setTemplateError] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string>(orderEmailTemplates[0].key);
  const [draftSubject, setDraftSubject] = useState(orderEmailTemplates[0].subject);
  const [draftHtml, setDraftHtml] = useState(orderEmailTemplates[0].html);
  const [savingTemplate, setSavingTemplate] = useState(false);

  /* Orders + sending */
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState("");
  const [sendKey, setSendKey] = useState<string>(orderEmailTemplates[0].key);
  const [recipient, setRecipient] = useState("");
  const [sending, setSending] = useState(false);

  /* Sender */
  const [settings, setSettings] = useState<EmailSettings>(emptyEmailSettings);
  const [password, setPassword] = useState("");
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [testTo, setTestTo] = useState("");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    let active = true;
    loadOrderTemplates().then((result) => {
      if (!active) return;
      setTemplates(result.templates);
      setOverrides(result.overrides);
      setTemplateError(result.error);
    });
    dbUntyped
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data, error }: { data: OrderRow[] | null; error: { message: string } | null }) => {
        if (!active) return;
        if (error) {
          setOrdersError(error.message);
          return;
        }
        setOrders((data ?? []) as OrderRow[]);
      });
    loadEmailSettings().then((result) => {
      if (!active) return;
      setSettings(result.settings);
      setSettingsError(result.error);
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedTemplate = useMemo(
    () => templates.find((template) => template.key === selectedKey) ?? templates[0],
    [templates, selectedKey],
  );

  useEffect(() => {
    if (!selectedTemplate) return;
    setDraftSubject(selectedTemplate.subject);
    setDraftHtml(selectedTemplate.html);
  }, [selectedTemplate]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === orderId) ?? null,
    [orders, orderId],
  );

  const variables = useMemo(
    () => buildOrderEmailVariables(selectedOrder, site),
    [selectedOrder, site],
  );

  const preview = useMemo(() => renderEmail(draftHtml, variables), [draftHtml, variables]);
  const sendTemplate = templates.find((template) => template.key === sendKey) ?? templates[0];

  function chooseOrder(id: string) {
    setOrderId(id);
    const order = orders.find((row) => row.id === id);
    if (!order) return;
    setRecipient(order.email ?? "");
    setSendKey(templateKeyForStatus(order.status));
  }

  async function onSaveTemplate() {
    if (!selectedTemplate) return;
    setSavingTemplate(true);
    const { error } = await saveOrderTemplate(selectedTemplate.key, {
      subject: draftSubject.trim(),
      html: draftHtml,
    });
    setSavingTemplate(false);
    if (error) {
      toast.error(`Could not save the template: ${error}`);
      return;
    }
    setTemplates((rows) =>
      rows.map((row) =>
        row.key === selectedTemplate.key
          ? { ...row, subject: draftSubject.trim(), html: draftHtml }
          : row,
      ),
    );
    setOverrides((set) => new Set(set).add(selectedTemplate.key));
    toast.success("Template saved");
  }

  async function onResetTemplate() {
    if (!selectedTemplate) return;
    const { error } = await resetOrderTemplate(selectedTemplate.key);
    if (error) {
      toast.error(`Could not restore the template: ${error}`);
      return;
    }
    const fallback = orderEmailTemplates.find((row) => row.key === selectedTemplate.key);
    if (fallback) {
      setTemplates((rows) => rows.map((row) => (row.key === fallback.key ? fallback : row)));
      setDraftSubject(fallback.subject);
      setDraftHtml(fallback.html);
    }
    setOverrides((set) => {
      const next = new Set(set);
      next.delete(selectedTemplate.key);
      return next;
    });
    toast.success("Original template restored");
  }

  async function onSend() {
    if (!sendTemplate) return;
    const to = recipient.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      toast.error("Enter a valid customer email address.");
      return;
    }
    setSending(true);
    const result = await sendEmail({
      to,
      subject: renderEmail(sendTemplate.subject, variables),
      html: renderEmail(sendTemplate.html, variables),
    });
    setSending(false);
    if (result.ok) toast.success(`Email sent to ${to}`);
    else toast.error(result.error ?? "Could not send the email.");
  }

  async function onSaveSettings() {
    setSavingSettings(true);
    const { error } = await saveEmailSettings({
      smtp_host: settings.smtp_host?.trim() || null,
      smtp_port: settings.smtp_port ?? null,
      smtp_secure: settings.smtp_secure,
      smtp_user: settings.smtp_user?.trim() || null,
      smtp_from_name: settings.smtp_from_name?.trim() || null,
      smtp_from_email: settings.smtp_from_email?.trim() || null,
      ...(password ? { smtp_password: password } : {}),
    });
    setSavingSettings(false);
    if (error) {
      toast.error(`Could not save the sender settings: ${error}`);
      return;
    }
    if (password) {
      setSettings((current) => ({ ...current, has_password: true }));
      setPassword("");
    }
    toast.success("Sender settings saved");
  }

  async function onSendTest() {
    const to = testTo.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      toast.error("Enter a valid email address for the test.");
      return;
    }
    setTesting(true);
    const result = await sendEmail({
      to,
      subject: `Test email from ${site.store_name ?? "your store"}`,
      html: `<p>Your store email sender is working. This message was sent from the admin panel on ${new Date().toLocaleString()}</p>`,
    });
    setTesting(false);
    if (result.ok) toast.success(`Test email sent to ${to}`);
    else toast.error(result.error ?? "Could not send the test email.");
  }

  return (
    <div className="mt-6">
      <TechLabel>Emails</TechLabel>
      <h2 className="mt-2 font-display text-[clamp(1.35rem,2.4vw,1.8rem)] leading-tight">
        Order emails &amp; templates
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-slate-500">
        Professional, mobile-ready emails for every step of an order. Edit the wording, preview it
        with a real order, then send it to the customer.
      </p>

      <Card
        icon={Mail}
        title="Send an order email"
        hint="Pick an order and the template that matches its status. The customer's address is filled in for you."
      >
        {ordersError && (
          <p className="mb-3 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
            Could not load orders: {ordersError}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Labeled label="Order">
            <select
              className="field"
              value={orderId}
              onChange={(event) => chooseOrder(event.target.value)}
            >
              <option value="">Choose an order…</option>
              {orders.map((order) => (
                <option key={order.id} value={order.id} className="bg-white">
                  {order.order_number} · {order.customer_name} · {order.status}
                </option>
              ))}
            </select>
          </Labeled>
          <Labeled label="Template">
            <select
              className="field"
              value={sendKey}
              onChange={(event) => setSendKey(event.target.value)}
            >
              {templates.map((template) => (
                <option key={template.key} value={template.key} className="bg-white">
                  {template.name}
                </option>
              ))}
            </select>
          </Labeled>
          <Labeled label="Send to" full>
            <input
              className="field"
              type="email"
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
              placeholder="customer@example.com"
            />
          </Labeled>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-500">
            {selectedOrder
              ? `Previewing ${selectedOrder.order_number}`
              : "Pick an order to preview real details"}
          </p>
          <button
            type="button"
            onClick={() => void onSend()}
            disabled={sending}
            className="btn-signal"
          >
            {sending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            {sending ? "Sending…" : "Send email"}
          </button>
        </div>
      </Card>

      <Card
        icon={Mail}
        title="Template editor"
        hint="Edit the subject and HTML, then preview it live with the selected order. Tokens like {{order_number}} are replaced when the email is sent."
      >
        {templateError && (
          <p className="mb-3 border border-amber-300/50 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800">
            Templates can be previewed and sent, but saving needs the email tables: {templateError}
          </p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          {templates.map((template) => {
            const active = template.key === selectedKey;
            return (
              <button
                key={template.key}
                type="button"
                onClick={() => setSelectedKey(template.key)}
                aria-pressed={active}
                className={`border p-3 text-left transition ${
                  active
                    ? "border-cyan/50 bg-cyan/5"
                    : "border-slate-200 bg-slate-50 hover:border-cyan/30"
                }`}
              >
                <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-700">
                  {template.name}
                  {overrides.has(template.key) && (
                    <span className="border border-cyan/40 px-1 py-0.5 text-[8px] text-cyan">
                      edited
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-[12px] leading-relaxed text-slate-500">
                  {template.description}
                </span>
              </button>
            );
          })}
        </div>

        {selectedTemplate && (
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <div className="space-y-3">
              <Labeled label="Subject">
                <input
                  className="field"
                  value={draftSubject}
                  onChange={(event) => setDraftSubject(event.target.value)}
                />
              </Labeled>
              <Labeled label="HTML body">
                <textarea
                  rows={14}
                  className="field font-mono text-[11px] leading-relaxed"
                  value={draftHtml}
                  onChange={(event) => setDraftHtml(event.target.value)}
                  spellCheck={false}
                />
              </Labeled>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-signal"
                  onClick={() => void onSaveTemplate()}
                  disabled={savingTemplate}
                >
                  {savingTemplate ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  {savingTemplate ? "Saving…" : "Save template"}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => void onResetTemplate()}
                  disabled={!overrides.has(selectedTemplate.key)}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Restore original
                </button>
              </div>
              <div className="border border-slate-200 bg-slate-50 p-3">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                  Available tokens
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {emailVariableHints.map((item) => (
                    <span
                      key={item.token}
                      title={item.hint}
                      className="border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[9px] text-slate-600"
                    >
                      {`{{${item.token}}}`}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="min-w-0">
              <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                Preview
              </span>
              <iframe
                title="Email preview"
                sandbox=""
                srcDoc={preview}
                className="h-[520px] w-full border border-slate-200 bg-white"
              />
            </div>
          </div>
        )}
      </Card>

      <Card
        icon={Server}
        title="Email sender (SMTP)"
        hint="Orders and customer emails are delivered through this mailbox. Use the SMTP details from your email provider."
      >
        {settingsError && (
          <p className="mb-3 border border-amber-300/50 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800">
            Could not read the sender settings: {settingsError}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Labeled label="SMTP host">
            <input
              className="field"
              value={settings.smtp_host ?? ""}
              onChange={(event) =>
                setSettings((current) => ({ ...current, smtp_host: event.target.value }))
              }
              placeholder="smtp.yourprovider.com"
            />
          </Labeled>
          <Labeled label="Port">
            <input
              className="field"
              type="number"
              inputMode="numeric"
              value={settings.smtp_port ?? ""}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  smtp_port: event.target.value ? Number(event.target.value) : null,
                }))
              }
              placeholder="465"
            />
          </Labeled>
          <Labeled label="Connection">
            <select
              className="field"
              value={settings.smtp_secure ? "ssl" : "starttls"}
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  smtp_secure: event.target.value === "ssl",
                }))
              }
            >
              <option value="ssl" className="bg-white">
                SSL (port 465)
              </option>
              <option value="starttls" className="bg-white">
                STARTTLS (port 587)
              </option>
            </select>
          </Labeled>
          <Labeled label="Username">
            <input
              className="field"
              value={settings.smtp_user ?? ""}
              onChange={(event) =>
                setSettings((current) => ({ ...current, smtp_user: event.target.value }))
              }
              placeholder="orders@yourdomain.com"
              autoComplete="off"
            />
          </Labeled>
          <Labeled label="Password">
            <input
              className="field"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={settings.has_password ? "•••••••• (saved)" : "Mailbox password"}
              autoComplete="new-password"
            />
          </Labeled>
          <Labeled label="From name">
            <input
              className="field"
              value={settings.smtp_from_name ?? ""}
              onChange={(event) =>
                setSettings((current) => ({ ...current, smtp_from_name: event.target.value }))
              }
              placeholder={site.store_name ?? "Your store"}
            />
          </Labeled>
          <Labeled label="From email" full>
            <input
              className="field"
              type="email"
              value={settings.smtp_from_email ?? ""}
              onChange={(event) =>
                setSettings((current) => ({ ...current, smtp_from_email: event.target.value }))
              }
              placeholder="orders@yourdomain.com"
            />
          </Labeled>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              className="field w-full sm:w-56"
              type="email"
              value={testTo}
              onChange={(event) => setTestTo(event.target.value)}
              placeholder="Send a test to…"
            />
            <button
              type="button"
              className="btn-ghost"
              onClick={() => void onSendTest()}
              disabled={testing}
            >
              {testing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Send test
            </button>
          </div>
          <button
            type="button"
            className="btn-signal"
            onClick={() => void onSaveSettings()}
            disabled={savingSettings}
          >
            {savingSettings ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {savingSettings ? "Saving…" : "Save sender"}
          </button>
        </div>
      </Card>
    </div>
  );
}
