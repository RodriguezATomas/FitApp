import {
  EDIT_SEGMENT,
  FIRST_PAGE,
  NEW_SEGMENT,
  PAGE_PARAM,
  PAPER_ROUTINES_PATH,
} from "./constants";

export function paperRoutinesPath(page: number = FIRST_PAGE): string {
  if (page <= FIRST_PAGE) return PAPER_ROUTINES_PATH;
  return `${PAPER_ROUTINES_PATH}?${new URLSearchParams({ [PAGE_PARAM]: String(page) })}`;
}

export function newPaperRoutinePath(): string {
  return `${PAPER_ROUTINES_PATH}/${NEW_SEGMENT}`;
}

export function paperRoutineDetailPath(paperRoutineId: string): string {
  return `${PAPER_ROUTINES_PATH}/${paperRoutineId}`;
}

export function paperRoutineEditPath(paperRoutineId: string): string {
  return `${paperRoutineDetailPath(paperRoutineId)}/${EDIT_SEGMENT}`;
}

export function readPageParam(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page >= FIRST_PAGE ? page : FIRST_PAGE;
}
