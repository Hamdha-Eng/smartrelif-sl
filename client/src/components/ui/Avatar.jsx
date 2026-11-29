import { initials } from '../../utils/teacherStats';

const SIZES = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg' };

/** Initials circle used wherever a teacher appears (no photos are stored yet). */
export default function Avatar({ name, size = 'md', highlighted = false }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${SIZES[size]} ${
        highlighted ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700'
      }`}
    >
      {initials(name)}
    </span>
  );
}
