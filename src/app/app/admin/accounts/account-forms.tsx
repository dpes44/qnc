"use client";

import { useActionState, useState, useTransition } from "react";
import { KeyRound, Plus, UserPlus } from "lucide-react";
import { ConfirmButton } from "@/components/confirm-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/form-message";
import { addUser, createAccount, resetPassword, setOrganizationActive, setUserActive } from "../actions";

function Field({ label, ...props }: { label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={props.id ?? props.name}>{label}</Label>
      <Input id={props.id ?? props.name} {...props} />
    </div>
  );
}

/** Suggests a readable random password the admin can hand over. */
function suggestPassword() {
  const words = "cinema screen popcorn ticket reel matinee lobby trailer poster stage".split(" ");
  const pick = () => words[Math.floor(Math.random() * words.length)];
  return `${pick()}-${pick()}-${Math.floor(100 + Math.random() * 900)}`;
}

function PasswordField({ name = "password", label = "Password" }: { name?: string; label?: string }) {
  const [value, setValue] = useState("");
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <div className="flex gap-2">
        <Input id={name} name={name} value={value} onChange={(e) => setValue(e.target.value)} required minLength={8} autoComplete="off" />
        <Button type="button" variant="outline" onClick={() => setValue(suggestPassword())}>
          Suggest
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">At least 8 characters. Note it down: it is shown only here.</p>
    </div>
  );
}

export function CreateAccountDialog() {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setFormKey((k) => k + 1);
      }}
    >
      <DialogTrigger render={<Button />}>
        <Plus /> New account
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New account</DialogTitle>
          <DialogDescription>Creates the company or theatre and its first login.</DialogDescription>
        </DialogHeader>
        <CreateAccountForm key={formKey} />
      </DialogContent>
    </Dialog>
  );
}

function CreateAccountForm() {
  const [state, action, pending] = useActionState(createAccount, null);
  const [type, setType] = useState<"company" | "theatre">("theatre");
  return (
    <form action={action} className="grid gap-3">
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
        {(["theatre", "company"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-md py-1.5 text-sm ${type === t ? "bg-background font-medium shadow-sm" : "text-muted-foreground"}`}
          >
            {t === "theatre" ? "Theatre" : "Product company"}
          </button>
        ))}
      </div>
      <input type="hidden" name="type" value={type} />
      <Field label={type === "theatre" ? "Theatre name" : "Company name"} name="orgName" required />
      <div className="grid grid-cols-2 gap-3">
        <Field label="City" name="city" />
        <Field label="Phone" name="phone" type="tel" />
      </div>
      <Field label="Contact person" name="userName" required />
      <Field label="Login email" name="email" type="email" required autoComplete="off" />
      <PasswordField />
      <FormError state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create account"}
      </Button>
    </form>
  );
}

export function AddUserDialog({ organizationId, orgName }: { organizationId: string; orgName: string }) {
  const [formKey, setFormKey] = useState(0);
  return (
    <Dialog onOpenChange={(o) => !o && setFormKey((k) => k + 1)}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <UserPlus /> Add login
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a login</DialogTitle>
          <DialogDescription>Another person at {orgName}.</DialogDescription>
        </DialogHeader>
        <AddUserForm key={formKey} organizationId={organizationId} />
      </DialogContent>
    </Dialog>
  );
}

function AddUserForm({ organizationId }: { organizationId: string }) {
  const [state, action, pending] = useActionState(addUser, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="organizationId" value={organizationId} />
      <Field label="Name" name="name" required />
      <Field label="Login email" name="email" type="email" required autoComplete="off" />
      <PasswordField />
      <FormError state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add login"}
      </Button>
    </form>
  );
}

export function ResetPasswordDialog({ userId, email }: { userId: string; email: string }) {
  const [formKey, setFormKey] = useState(0);
  return (
    <Dialog onOpenChange={(o) => !o && setFormKey((k) => k + 1)}>
      <DialogTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Reset password for ${email}`} />}>
        <KeyRound />
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>Set a new password for {email}. They will be signed out everywhere.</DialogDescription>
        </DialogHeader>
        <ResetForm key={formKey} userId={userId} />
      </DialogContent>
    </Dialog>
  );
}

function ResetForm({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState(resetPassword, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="userId" value={userId} />
      <PasswordField label="New password" />
      <FormError state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Set password"}
      </Button>
    </form>
  );
}

export function UserToggle({ userId, active }: { userId: string; active: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(() => setUserActive(userId, !active))}
    >
      {active ? "Turn off" : "Turn on"}
    </Button>
  );
}

export function OrgToggle({ organizationId, active, name }: { organizationId: string; active: boolean; name: string }) {
  const [pending, startTransition] = useTransition();
  const toggle = () => startTransition(() => setOrganizationActive(organizationId, !active));
  if (!active) {
    return (
      <Button variant="outline" size="sm" disabled={pending} onClick={toggle}>
        Turn account back on
      </Button>
    );
  }
  return (
    <ConfirmButton
      render={<Button variant="ghost" size="sm" disabled={pending} />}
      title={`Turn off ${name}?`}
      description="All its logins will be signed out and blocked."
      confirmLabel="Turn off"
      onConfirm={toggle}
    >
      Turn off account
    </ConfirmButton>
  );
}
