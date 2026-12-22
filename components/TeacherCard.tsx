import Link from "next/link";
import type { Teacher } from "@/services/teachers";

type TeacherCardProps = {
  teacher: Teacher;
};

export function TeacherCard({ teacher }: TeacherCardProps) {
  return (
    <Link
      href={`/teachers/${teacher.id}`}
      className="surface-card flex h-full flex-col p-6 transition-all duration-200 hover:-translate-y-1 hover:border-gold/35 hover:shadow-xl"
    >
      {teacher.imageUrl ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={teacher.imageUrl}
          alt={teacher.name}
          className="h-24 w-24 rounded-full object-cover ring-2 ring-gold/35 ring-offset-2 ring-offset-surface"
        />
      ) : (
        <span
          className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-solid text-2xl font-bold text-white ring-2 ring-gold/35 ring-offset-2 ring-offset-surface"
          aria-hidden
        >
          {teacher.initials}
        </span>
      )}
      <h3 className="mt-5 font-serif text-xl font-semibold text-foreground">{teacher.name}</h3>
      <p className="mt-1 text-sm font-medium text-gold">{teacher.specialization}</p>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{teacher.bio}</p>
      <span className="mt-auto pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-gold">View profile →</span>
    </Link>
  );
}
