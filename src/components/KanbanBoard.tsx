'use client';

import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { updateTaskStatus } from '@/actions/task';
import TaskModal from './TaskModal';
import { MessageSquare, CheckSquare, Calendar } from 'lucide-react';
import { format } from 'date-fns';

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  assignee: { username: string } | null;
  deadline?: Date | null;
  subtasks: any[];
  comments: any[];
};

export default function KanbanBoard({ initialTasks, currentUser }: { initialTasks: Task[], currentUser: string }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [mounted, setMounted] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    setMounted(true);
    setTasks(initialTasks);
  }, [initialTasks]);

  if (!mounted) return null;

  const columns = [
    { id: 'TODO', title: 'To-Do' },
    { id: 'IN_PROGRESS', title: 'In Progress' },
    { id: 'DONE', title: 'Done' }
  ];

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const sourceStatus = result.source.droppableId;
    const destStatus = result.destination.droppableId;
    const taskId = result.draggableId;

    if (sourceStatus === destStatus) return;

    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: destStatus } : t));

    try {
      await updateTaskStatus(taskId, destStatus);
    } catch (e) {
      console.error(e);
      setTasks(initialTasks);
    }
  };

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-board">
          {columns.map(col => (
            <Droppable key={col.id} droppableId={col.id}>
              {(provided) => (
                <div 
                  className="kanban-column"
                  ref={provided.innerRef} 
                  {...provided.droppableProps}
                >
                  <div className="kanban-column-header">
                    {col.title}
                    <span className="badge-green">
                      {tasks.filter(t => t.status === col.id).length}
                    </span>
                  </div>

                  <div className="kanban-task-list">
                    {tasks.filter(t => t.status === col.id).map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            className="kanban-task"
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => setSelectedTask(task)}
                            style={{
                              ...provided.draggableProps.style,
                              boxShadow: snapshot.isDragging ? '0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 10px 10px -5px rgba(0, 0, 0, 0.1)' : undefined,
                              transform: snapshot.isDragging ? 'rotate(3deg) scale(1.02)' : provided.draggableProps.style?.transform,
                              zIndex: snapshot.isDragging ? 100 : 1,
                            }}
                          >
                            <div className="heading-2" style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>{task.title}</div>
                            
                            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                              {task.deadline && (
                                <span className="badge-gold" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: new Date(task.deadline) < new Date() ? 'rgba(239, 68, 68, 0.2)' : undefined, color: new Date(task.deadline) < new Date() ? '#ef4444' : undefined, borderColor: new Date(task.deadline) < new Date() ? 'rgba(239, 68, 68, 0.3)' : undefined }}>
                                  <Calendar size={12} /> {format(new Date(task.deadline), 'MMM dd')}
                                </span>
                              )}
                              {task.subtasks?.length > 0 && (
                                <span className="badge-blue" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <CheckSquare size={12} /> {task.subtasks.filter(s => s.isCompleted).length}/{task.subtasks.length}
                                </span>
                              )}
                              {task.comments?.length > 0 && (
                                <span className="badge-blue" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <MessageSquare size={12} /> {task.comments.length}
                                </span>
                              )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                              {task.assignee ? (
                                <span className="badge-green" style={{ background: 'var(--primary-accent-light)', color: 'var(--primary-accent)', borderColor: 'var(--primary-accent)' }}>{task.assignee.username}</span>
                              ) : (
                                <span className="badge-gold" style={{ opacity: 0.4, border: 'none' }}>Unassigned</span>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {selectedTask && (
        <TaskModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
          currentUser={currentUser}
        />
      )}
    </>
  );
}
