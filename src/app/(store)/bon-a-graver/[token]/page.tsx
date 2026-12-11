import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProofApprovalClient } from "@/components/store/ProofApprovalClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Validation Bon à Graver — Atelier Dollars Bijoux",
  robots: { index: false, follow: false },
};

export default async function ProofApprovalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const proof = await prisma.proofApproval.findUnique({ where: { token } });
  if (!proof) notFound();

  return (
    <div className="px-4 sm:px-6 py-8 sm:py-12">
      <ProofApprovalClient
        token={proof.token}
        targetReference={proof.targetReference}
        version={proof.version}
        mockupUrl={proof.mockupUrl}
        atelierNote={proof.atelierNote}
        status={proof.status}
        clientComment={proof.clientComment}
      />
    </div>
  );
}
