import type { Occupation, Gender } from "@prisma/client";
import Image from "next/image";
import { getInitialsFromName } from "@/utils/initials";
import { occupationLabel } from "@/services/occupations";
import { formatDateOfBirthDisplay } from "@/utils/profile-format";
import {
  getProfileCountryOrDefault,
  parseStoredProfileWhatsApp,
  formatProfileDialCode,
} from "@/services/countries";
import { Mail, Phone, MapPin, Calendar, Briefcase, User } from "lucide-react";

type ProfileDetailsCardProps = {
  name: string | null;
  email: string;
  fatherName: string | null;
  dateOfBirth: Date | null;
  occupation: Occupation | null;
  address: string | null;
  whatsapp: string | null;
  image: string | null;
  gender: Gender | null;
  registrationNumber?: string | null;
  onEdit: () => void;
};

export function ProfileDetailsCard({
  name,
  email,
  fatherName,
  dateOfBirth,
  occupation,
  address,
  whatsapp,
  image,
  gender,
  registrationNumber,
  onEdit,
}: ProfileDetailsCardProps) {
  const profileImage = image || (gender === "FEMALE" ? "/assets/female_icon.png" : gender === "MALE" ? "/assets/male_icon.png" : null);
  const displayName = name?.trim() || "Student";
  const initials = getInitialsFromName(displayName);

  const parsedWhatsApp = parseStoredProfileWhatsApp(whatsapp);
  const selectedCountry = getProfileCountryOrDefault(parsedWhatsApp.countryCode);

  const formattedWhatsApp = whatsapp
    ? `${formatProfileDialCode(selectedCountry.dialCode)} ${parsedWhatsApp.localNumber}`
    : "Not provided";

  return (
    <div className="w-full space-y-6">
      {/* Top User Card */}
      <div className="surface-card relative overflow-hidden p-6 sm:p-8">
        <div className="pattern-islamic pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="shrink-0">
            {profileImage ? (
              <Image
                src={profileImage}
                alt="Profile"
                width={112}
                height={112}
                className="h-28 w-28 rounded-full object-cover ring-2 ring-gold/40 ring-offset-2 ring-offset-surface"
                unoptimized
              />
            ) : (
              <div
                className="flex h-28 w-28 items-center justify-center rounded-full bg-primary-solid text-3xl font-bold text-white ring-2 ring-gold/40 ring-offset-2 ring-offset-surface"
                aria-hidden
              >
                {initials}
              </div>
            )}
          </div>
          <div className="flex-1 space-y-2">
            <p className="section-kicker">Student profile</p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-3xl font-semibold text-foreground">{displayName}</h1>
            </div>
            {registrationNumber && (
              <p className="inline-flex rounded-full bg-accent-muted px-3 py-1 text-sm font-medium text-primary">
                Student ID: <span className="ml-1 font-semibold">{registrationNumber}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-gold" />
            <h2 className="font-serif text-2xl font-semibold text-foreground">Personal Information</h2>
          </div>
          <button
            onClick={onEdit}
            className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-primary transition-colors hover:border-gold/40 hover:bg-accent-muted"
          >
            Edit Details
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Email */}
          <div className="surface-card flex items-start gap-4 p-4">
            <div className="mt-0.5 rounded-xl bg-accent-muted p-2.5 text-gold">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Email Address</p>
              <p className="mt-1 text-sm font-semibold text-foreground break-all">{email}</p>
            </div>
          </div>

          {/* WhatsApp */}
          <div className="surface-card flex items-start gap-4 p-4">
            <div className="mt-0.5 rounded-xl bg-accent-muted p-2.5 text-gold">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Phone Number</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{formattedWhatsApp}</p>
            </div>
          </div>

          {/* Father's Name */}
          <div className="surface-card flex items-start gap-4 p-4">
            <div className="mt-0.5 rounded-xl bg-accent-muted p-2.5 text-gold">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Father&apos;s Name</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{fatherName || "Not provided"}</p>
            </div>
          </div>

          {/* DOB */}
          <div className="surface-card flex items-start gap-4 p-4">
            <div className="mt-0.5 rounded-xl bg-accent-muted p-2.5 text-gold">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Date of Birth</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {formatDateOfBirthDisplay(dateOfBirth) || "Not provided"}
              </p>
            </div>
          </div>

          {/* Gender */}
          <div className="surface-card flex items-start gap-4 p-4">
            <div className="mt-0.5 rounded-xl bg-accent-muted p-2.5 text-gold">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Gender</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {gender ? (gender === "MALE" ? "Male" : "Female") : "Not provided"}
              </p>
            </div>
          </div>

          {/* Occupation */}
          <div className="surface-card flex items-start gap-4 p-4">
            <div className="mt-0.5 rounded-xl bg-accent-muted p-2.5 text-gold">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Occupation</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {occupation ? occupationLabel(occupation) : "Not provided"}
              </p>
            </div>
          </div>

          {/* Address */}
          <div className="surface-card flex items-start gap-4 p-4">
            <div className="mt-0.5 rounded-xl bg-accent-muted p-2.5 text-gold">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Address</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{address || "Not provided"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
