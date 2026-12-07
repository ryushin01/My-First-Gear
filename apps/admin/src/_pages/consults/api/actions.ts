"use server";

import { revalidatePath } from "next/cache";
import { isOneOf } from "@mfg/catalog";
import { consultStatuses, getDb, updateConsultStatus } from "@mfg/db";
import { ACTION_FAILED_MESSAGE } from "@/shared/lib";
import { guardAction, isAdmin, NOT_ADMIN_MESSAGE } from "@/shared/lib/server";
import type { ActionState } from "@/shared/ui";

export async function updateConsultStatusAction(_: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAdmin())) return { ok: false, message: NOT_ADMIN_MESSAGE };
  const id = Number(formData.get("id"));
  const status = formData.get("status");
  if (!Number.isInteger(id) || !isOneOf(consultStatuses, status)) return { ok: false, message: "잘못된 요청입니다." };
  return guardAction<ActionState>(
    "consult-status",
    async () => {
      const row = await updateConsultStatus(getDb(), id, status);
      if (!row) return { ok: false, message: "상담 신청을 찾지 못했습니다." };
      revalidatePath("/consults");
      revalidatePath("/");
      return { ok: true, message: "상태를 바꿨습니다." };
    },
    () => ({ ok: false, message: ACTION_FAILED_MESSAGE }),
  );
}
