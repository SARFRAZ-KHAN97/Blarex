import ApprovalBoard from "@/components/portal/ApprovalBoard";
import RouteMatrix from "@/components/portal/RouteMatrix";
import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import Surface from "@/components/ui/Surface";
import { adminRouteCatalog } from "@/lib/endpoints";
import { approvalBuckets } from "@/lib/mock-data";

const checklist = [
  "Validate project context and current site inventory before approving materials.",
  "Confirm wage, identity, and face-reference details before approving enrollment.",
  "Use notes fields consistently on rejected material and kharcha requests.",
  "Review edit and removal requests against existing worker project assignments."
];

export default function ApprovalsPage() {
  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Approval queues"
        title="Review inbox for supervisor-originated requests"
        description="All five approval buckets live together here so the admin team can process them from one action center."
        action={<Button variant="secondary">Open high priority items</Button>}
      />

      <Surface
        title="Pending approvals"
        subtitle="Tabbed queue for material, worker, and kharcha decisions."
      >
        <ApprovalBoard buckets={approvalBuckets} />
      </Surface>

      <div className="split-grid">
        <Surface
          title="Admin review checklist"
          subtitle="A short ruleset to keep reviews consistent across the portal."
        >
          <ol className="list-plain">
            {checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </Surface>

        <RouteMatrix
          title="Mapped approval endpoints"
          subtitle="Review and queue retrieval routes for all approval workflows."
          routes={adminRouteCatalog.approvals}
        />
      </div>
    </div>
  );
}
