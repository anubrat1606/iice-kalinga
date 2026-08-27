"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, Check, MapPin, Plus, Save, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  branchesSeed,
  defaultNotificationMatrix,
  notificationChannels,
  notificationEvents,
  type Branch,
} from "@/data/admin-settings";
import { fetchSettings, saveGeneralSettings, saveBranches, saveNotifications, type GeneralSettings, type SiteSettings } from "@/lib/api/settings";
import { siteConfig } from "@/config/site";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/utils";

function SavedHint({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-success"
        >
          <Check className="size-4" /> Saved
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function useSaved() {
  const [saved, setSaved] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const trigger = () => {
    setSaved(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 2500);
  };
  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return [saved, trigger] as const;
}

const fallbackSettings: SiteSettings = {
  general: {
    name: siteConfig.name,
    tagline: siteConfig.tagline,
    email: siteConfig.contact.email,
    phone: siteConfig.contact.phone,
    address: siteConfig.contact.address,
    academicYear: "2025 – 26",
  },
  branches: branchesSeed,
  notifications: defaultNotificationMatrix,
};

export function SettingsManager() {
  const [settings, setSettings] = React.useState<SiteSettings | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchSettings()
      .then((s) => active && setSettings(s))
      .catch(() => active && setSettings(fallbackSettings));
    return () => {
      active = false;
    };
  }, []);

  if (!settings) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-96 w-full max-w-2xl" />
      </div>
    );
  }

  return (
    <Tabs defaultValue="general" className="space-y-6">
      <TabsList className="w-full max-w-md">
        <TabsTrigger value="general" className="flex-1">General</TabsTrigger>
        <TabsTrigger value="branches" className="flex-1">Branches</TabsTrigger>
        <TabsTrigger value="notifications" className="flex-1">Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="general">
        <GeneralTab initial={settings.general} />
      </TabsContent>
      <TabsContent value="branches">
        <BranchesTab initial={settings.branches} />
      </TabsContent>
      <TabsContent value="notifications">
        <NotificationsTab initial={settings.notifications} />
      </TabsContent>
    </Tabs>
  );
}

function GeneralTab({ initial }: { initial: GeneralSettings }) {
  const [form, setForm] = React.useState(initial);
  const [saved, save] = useSaved();

  const field = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await saveGeneralSettings(form);
        save();
      }}
      className="card-surface max-w-2xl p-6"
    >
      <h3 className="font-display text-base font-semibold tracking-tight">Institute profile</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">Public details shown across the platform.</p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="s-name">Institute name</Label>
          <Input id="s-name" value={form.name} onChange={(e) => field("name", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="s-year">Academic year</Label>
          <Input id="s-year" value={form.academicYear} onChange={(e) => field("academicYear", e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="s-tagline">Tagline</Label>
          <Input id="s-tagline" value={form.tagline} onChange={(e) => field("tagline", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="s-email">Contact email</Label>
          <Input id="s-email" type="email" value={form.email} onChange={(e) => field("email", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="s-phone">Contact phone</Label>
          <Input id="s-phone" value={form.phone} onChange={(e) => field("phone", e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="s-address">Address</Label>
          <Textarea id="s-address" value={form.address} onChange={(e) => field("address", e.target.value)} className="min-h-[72px]" />
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <Button type="submit" variant="gradient">
          <Save className="size-4" /> Save changes
        </Button>
        <SavedHint show={saved} />
      </div>
    </form>
  );
}

function BranchesTab({ initial }: { initial: Branch[] }) {
  const [branches, setBranches] = React.useState<Branch[]>(initial);
  const [addOpen, setAddOpen] = React.useState(false);

  const makePrimary = (id: string) => {
    const next = branches.map((b) => ({ ...b, isPrimary: b.id === id }));
    setBranches(next);
    void saveBranches(next);
  };
  const remove = (id: string) => {
    const next = branches.filter((b) => b.id !== id);
    setBranches(next);
    void saveBranches(next);
  };
  const add = (b: Branch) => {
    const next = [...branches, b];
    setBranches(next);
    void saveBranches(next);
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-semibold tracking-tight">Branches & campuses</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Manage multiple campuses across locations.</p>
        </div>
        <Button variant="gradient" onClick={() => setAddOpen(true)}>
          <Plus className="size-4" /> Add branch
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {branches.map((b) => (
          <motion.div
            key={b.id}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-surface flex flex-col p-5"
          >
            <div className="flex items-start justify-between">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Building2 className="size-5" />
              </span>
              {b.isPrimary ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Star className="size-3 fill-current" /> Primary
                </span>
              ) : (
                <button onClick={() => makePrimary(b.id)} className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary cursor-pointer">
                  Make primary
                </button>
              )}
            </div>
            <h4 className="mt-4 font-display text-base font-semibold tracking-tight">{b.name}</h4>
            <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0" /> {b.address}
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm">
                <span className="font-display text-lg font-bold tabular-nums">{formatNumber(b.students)}</span>
                <span className="text-muted-foreground"> students</span>
              </span>
              {!b.isPrimary && (
                <button onClick={() => remove(b.id)} aria-label={`Remove ${b.name}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer">
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <AddBranchDialog open={addOpen} onOpenChange={setAddOpen} onAdd={add} />
    </div>
  );
}

function AddBranchDialog({ open, onOpenChange, onAdd }: { open: boolean; onOpenChange: (v: boolean) => void; onAdd: (b: Branch) => void }) {
  const [form, setForm] = React.useState({ name: "", city: "", address: "" });
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setForm({ name: "", city: "", address: "" });
      setError("");
    }
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.city.trim()) {
      setError("Branch name and city are required.");
      return;
    }
    onAdd({
      id: `br-${Math.random().toString(36).slice(2, 7)}`,
      name: form.name.trim(),
      city: form.city.trim(),
      address: form.address.trim() || form.city.trim(),
      students: 0,
      isPrimary: false,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a branch</DialogTitle>
          <DialogDescription>Set up a new campus or centre.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="b-name">Branch name</Label>
              <Input id="b-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Rourkela Centre" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-city">City</Label>
              <Input id="b-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Rourkela" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="b-address">Address</Label>
            <Input id="b-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street, area, PIN" />
          </div>
          {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Add branch</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function NotificationsTab({ initial }: { initial: Record<string, Record<string, boolean>> }) {
  const [matrix, setMatrix] = React.useState(initial);
  const [saved, save] = useSaved();

  const toggle = (event: string, channel: string) =>
    setMatrix((prev) => ({ ...prev, [event]: { ...prev[event], [channel]: !prev[event][channel] } }));

  return (
    <div className="card-surface p-6">
      <h3 className="font-display text-base font-semibold tracking-tight">Notification channels</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">Choose how students are notified for each event.</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="py-3 pr-4 font-medium">Event</th>
              {notificationChannels.map((c) => (
                <th key={c.key} className="px-4 py-3 text-center font-medium">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {notificationEvents.map((ev) => (
              <tr key={ev.key}>
                <td className="py-3.5 pr-4 font-medium">{ev.label}</td>
                {notificationChannels.map((c) => (
                  <td key={c.key} className="px-4 py-3.5 text-center">
                    <div className="flex justify-center">
                      <Switch checked={matrix[ev.key]?.[c.key] ?? false} onCheckedChange={() => toggle(ev.key, c.key)} aria-label={`${ev.label} via ${c.label}`} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center gap-4 border-t border-border pt-5">
        <Button
          variant="gradient"
          onClick={async () => {
            await saveNotifications(matrix);
            save();
          }}
        >
          <Save className="size-4" /> Save preferences
        </Button>
        <SavedHint show={saved} />
      </div>
    </div>
  );
}
