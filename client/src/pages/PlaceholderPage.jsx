import { Construction } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';

/**
 * Holds a route open for a screen another task will build, so the menu works
 * end to end and teammates know exactly which file to replace.
 */
export default function PlaceholderPage({ title, jira, owner }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <Construction className="h-8 w-8 text-slate-400" aria-hidden="true" />
        <p className="font-medium text-slate-700">This screen is coming in {jira}.</p>
        {owner && <p className="text-sm text-slate-500">Owner: {owner}</p>}
      </div>
    </>
  );
}
