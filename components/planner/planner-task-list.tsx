"use client"

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"

import { SortableTaskRow } from "./sortable-task-row"
import { countByTemplateInList } from "./template-stats"
import type { Task } from "./types"

type PlannerTaskListProps = {
  tasks: Task[]
  taskIds: string[]
  activeTimerTaskId: string | null
  remainingSeconds: number
  onDragEnd: (event: DragEndEvent) => void
  onAddTask: () => void
  onCompleteTask: (id: string) => void
  onCancelTask: (id: string) => void
  onStartTimer: (taskId: string, minutes: number) => void
}

export function PlannerTaskList({
  tasks,
  taskIds,
  activeTimerTaskId,
  remainingSeconds,
  onDragEnd,
  onAddTask,
  onCompleteTask,
  onCancelTask,
  onStartTimer,
}: PlannerTaskListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold tracking-tight">오늘의 할 일</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={onAddTask}
        >
          <Plus className="size-3.5" />할 일 추가
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {tasks.map((task) => (
              <SortableTaskRow
                key={task.id}
                task={task}
                seriesStats={countByTemplateInList(tasks, task.templateId)}
                isTimerActive={activeTimerTaskId === task.id}
                remainingSeconds={remainingSeconds}
                onComplete={() => onCompleteTask(task.id)}
                onCancel={() => onCancelTask(task.id)}
                onStartTimer={(min) => onStartTimer(task.id, min)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </>
  )
}
