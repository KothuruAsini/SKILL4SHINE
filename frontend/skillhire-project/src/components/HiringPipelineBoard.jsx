import React, { useState, useEffect } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Move, Trash2, Edit3, Users } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { recruiterApi } from '../services/recruiterApi';

const HiringPipelineBoard = () => {
  const [stages, setStages] = useState([
    {
      id: 'applied',
      title: 'Applied',
      candidates: [
        { id: 1, name: 'John Doe', role: 'Frontend Dev', score: 85 },
        { id: 2, name: 'Jane Smith', role: 'Backend Dev', score: 78 },
      ]
    },
    {
      id: 'screening',
      title: 'Screening',
      candidates: [
        { id: 3, name: 'Mike Wilson', role: 'Fullstack', score: 92 },
      ]
    },
    {
      id: 'interview',
      title: 'Interview',
      candidates: [
        { id: 4, name: 'Sarah Johnson', role: 'DevOps', score: 88 },
        { id: 5, name: 'Tom Brown', role: 'Data Scientist', score: 76 },
      ]
    },
    {
      id: 'offer',
      title: 'Offer',
      candidates: []
    },
    {
      id: 'hired',
      title: 'Hired',
      candidates: [
        { id: 6, name: 'Emily Davis', role: 'Product Manager', score: 94 },
      ]
    },
  ]);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const loadPipeline = async () => {
      try {
        const response = await recruiterApi.getCompanyJobApps();
        const applications = response?.data?.applications || [];

        if (!applications.length) {
          return;
        }

        const stageMap = {
          applied: 'applied',
          pending: 'applied',
          reviewing: 'screening',
          screening: 'screening',
          shortlisted: 'interview',
          interview: 'interview',
          technical_interview: 'interview',
          behavioral_interview: 'interview',
          offer: 'offer',
          offered: 'offer',
          hired: 'hired',
        };

        const nextStages = [
          { id: 'applied', title: 'Applied', candidates: [] },
          { id: 'screening', title: 'Screening', candidates: [] },
          { id: 'interview', title: 'Interview', candidates: [] },
          { id: 'offer', title: 'Offer', candidates: [] },
          { id: 'hired', title: 'Hired', candidates: [] },
        ];

        applications.forEach((app) => {
          const normalizedStage = stageMap[app.current_stage] || stageMap[app.status] || 'applied';
          const target = nextStages.find((stage) => stage.id === normalizedStage);
          if (!target) return;

          target.candidates.push({
            id: app.id,
            name: app.candidate,
            role: app.job_title,
            score: 0,
          });
        });

        setStages(nextStages);
      } catch (error) {
        console.error('Failed to load pipeline applications:', error);
      }
    };

    loadPipeline();
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const findContainer = (id) => {
    if (stages.some((stage) => stage.id === id)) {
      return id;
    }
    const found = stages.find((stage) => stage.candidates.some((candidate) => candidate.id === id));
    if (found) {
      return found.id;
    }
    return null;
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) {
      setActiveId(null);
      return;
    }

    const activeContainer = findContainer(active.id);
    const overContainer = findContainer(over.id);
    if (!activeContainer || !overContainer) {
      setActiveId(null);
      return;
    }

    if (activeContainer === overContainer) {
      const activeStageIndex = stages.findIndex((stage) => stage.id === activeContainer);
      const activeCandidates = stages[activeStageIndex].candidates;
      const oldIndex = activeCandidates.findIndex((candidate) => candidate.id === active.id);
      const newIndex = activeCandidates.findIndex((candidate) => candidate.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        setStages((prev) => {
          const next = [...prev];
          next[activeStageIndex] = {
            ...next[activeStageIndex],
            candidates: arrayMove(next[activeStageIndex].candidates, oldIndex, newIndex),
          };
          return next;
        });
      }
      setActiveId(null);
      return;
    }

    setStages((prev) => {
      const next = [...prev];
      const sourceIndex = next.findIndex((stage) => stage.id === activeContainer);
      const targetIndex = next.findIndex((stage) => stage.id === overContainer);
      const movingIndex = next[sourceIndex].candidates.findIndex((candidate) => candidate.id === active.id);
      if (sourceIndex === -1 || targetIndex === -1 || movingIndex === -1) {
        return prev;
      }

      const [movingCandidate] = next[sourceIndex].candidates.splice(movingIndex, 1);
      next[targetIndex].candidates.push(movingCandidate);
      return next;
    });

    setActiveId(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Hiring Pipeline</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Drag & drop candidates between stages</p>
        </div>
        <button className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-8 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center space-x-2">
          <Plus size={20} />
          <span>Add Stage</span>
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {stages.map((stage) => (
            <SortableStage key={stage.id} stage={stage} />
          ))}
        </div>
      </DndContext>
    </div>
  );
};

function SortableStage({ stage }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: stage.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border-2 border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 transition-all bg-gradient-to-b from-white/80 to-gray-50/80 dark:from-gray-800/80 dark:to-gray-900/80 backdrop-blur-sm"
    >
      {/* Stage Header */}
      <div className="p-6 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{stage.title}</h3>
          <div className="flex items-center space-x-2 text-sm">
            <span className="font-semibold text-2xl">{stage.candidates.length}</span>
            <div className="w-2 h-2 bg-green-500 rounded-full" />
          </div>
        </div>
        <div className="flex items-center mt-2 text-sm text-gray-500 dark:text-gray-400">
          <span>Click to view details</span>
        </div>
      </div>

      {/* Candidates List */}
      <SortableContext items={stage.candidates.map(c => c.id)} strategy={verticalListSortingStrategy}>
        <div className="p-4 max-h-96 overflow-y-auto">
          {stage.candidates.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">No candidates in this stage</p>
            </div>
          ) : (
            stage.candidates.map((candidate) => (
              <SortableCandidate key={candidate.id} candidate={candidate} />
            ))
          )}
        </div>
      </SortableContext>

      {/* Stage Actions */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50 rounded-b-3xl">
        <div className="flex items-center space-x-2">
          <button className="flex-1 flex items-center justify-center p-2 hover:bg-white dark:hover:bg-gray-700 rounded-xl transition-colors text-sm font-medium">
            <Move className="w-4 h-4 mr-2" />
            Move All
          </button>
          <button className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-xl transition-colors">
            <Edit3 className="w-4 h-4" />
          </button>
          <button className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-xl transition-colors">
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

function SortableCandidate({ candidate }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: candidate.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm border border-gray-200 dark:border-gray-600 rounded-xl p-4 mb-3 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-500 hover:bg-white dark:hover:bg-gray-600 transition-all cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="font-bold text-white text-sm">{candidate.name.charAt(0)}</span>
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-gray-900 dark:text-white truncate">{candidate.name}</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{candidate.role}</p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-green-600 dark:text-green-400">{candidate.score}%</div>
          </div>
        </div>
        <div className="flex items-center ml-3">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default HiringPipelineBoard;

