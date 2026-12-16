"use client";

import axios, { AxiosError } from "axios";
import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Button,
  Input,
  SelectField,
  TextareaField,
  carolaToast,
} from "@/components/ui";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("booking");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { data } = await axios.post<{ ticketId: string }>(
        "/api/contact",
        { name, email, phone, topic, message }
      );
      setTicketId(data.ticketId);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      carolaToast.success("Concierge ticket logged", {
        description: "Our desk typically responds within 30 minutes.",
      });
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      const msg =
        axiosErr.response?.data?.message ||
        "Unable to send message. Please try again.";
      setError(msg);
      carolaToast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
        />
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Phone / WhatsApp (Optional)"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+880 17..."
        />
        <SelectField
          label="Inquiry Topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          options={[
            { label: "Reservation & Dates", value: "booking" },
            { label: "Chauffeur & Airport Transfer", value: "chauffeur" },
            { label: "Corporate / Long-Term Hire", value: "corporate" },
            { label: "Payment & Invoices", value: "billing" },
            { label: "General Concierge", value: "general" },
          ]}
        />
      </div>

      <TextareaField
        label="Message"
        required
        rows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Share your travel dates, preferred hub, or booking reference..."
      />

      {error && (
        <p role="alert" className="text-xs text-status-danger">
          {error}
        </p>
      )}

      {ticketId && (
        <div className="border border-hairline border-l-2 border-l-status-success bg-inset p-4 font-mono text-xs text-ink">
          TICKET LOGGED · REF #{ticketId.slice(-8).toUpperCase()}
        </div>
      )}

      <Button
        type="submit"
        loading={submitting}
        rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
      >
        Send to Concierge
      </Button>
    </form>
  );
}
