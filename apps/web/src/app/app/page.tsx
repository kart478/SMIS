import type { Metadata } from "next";
import { WorkspaceShell } from "../../components/workspace/workspace-shell";
import "../../components/workspace/workspace.css";
import "../../components/workspace/student-management.css";
import "../../components/workspace/people-management.css";
import "../../components/workspace/academic-management.css";
import "../../components/workspace/teaching-operations.css";
import "../../components/workspace/attendance-management.css";
import "../../components/workspace/timetable-management.css";

export const metadata: Metadata = {
  title: "Demonstration workspace",
  description:
    "Preview role-based school and platform workspaces in the SMIS prototype.",
};

export default function WorkspacePage() {
  return <WorkspaceShell />;
}
