
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ClipboardList, 
  History, 
  ChefHat, 
  Calendar, 
  CheckCircle2, 
  Circle, 
  Download, 
  Plus, 
  Trash2,
  Menu,
  X,
  FileSpreadsheet,
  Clock,
  Thermometer,
  Save,
  ChevronRight,
  ChevronLeft,
  Settings,
  Utensils,
  UserCheck,
  Pencil
} from 'lucide-react';
import { HACCPTask, PrepTask, PrepStatus, HaccpFrequency, Appliance, TemperatureReading } from './types';
import { INITIAL_HACCP_TASKS, INITIAL_PREP_TASKS, INITIAL_APPLIANCES, CATEGORY_COLORS } from './constants';
import { getCurrentWeekAndYear, exportToCSV } from './utils';

const App: React.FC = () => {
  // State
  const [activeTab, setActiveTab] = useState<'haccp' | 'prep' | 'archive' | 'temperature'>('haccp');
  const [haccpTasks, setHaccpTasks] = useState<HACCPTask[]>([]);
  const [prepTasks, setPrepTasks] = useState<PrepTask[]>([]);
  const [archive, setArchive] = useState<HACCPTask[]>([]);
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [tempHistory, setTempHistory] = useState<TemperatureReading[]>([]);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTask, setEditingTask] = useState<HACCPTask | PrepTask | null>(null);
  const [isAddingAppliance, setIsAddingAppliance] = useState(false);
  
  // Export Modal State
  const [isExportHaccpModalOpen, setIsExportHaccpModalOpen] = useState(false);
  const [validatorFirstName, setValidatorFirstName] = useState('');
  const [validatorLastName, setValidatorLastName] = useState('');
  
  // Selected Appliance for sub-menu
  const [selectedApplianceId, setSelectedApplianceId] = useState<string | null>(null);

  // Modal Fields
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<string>('');
  const [newTaskFrequency, setNewTaskFrequency] = useState<HaccpFrequency>('Quotidien');

  // Appliance Modal Fields
  const [newAppName, setNewAppName] = useState('');
  const [newAppType, setNewAppType] = useState<Appliance['type']>('Fridge');
  const [newAppMin, setNewAppMin] = useState(0);
  const [newAppMax, setNewAppMax] = useState(4);
  
  // Filter for HACCP
  const [haccpFrequencyFilter, setHaccpFrequencyFilter] = useState<HaccpFrequency>('Quotidien');

  const { week: currentWeek, year: currentYear } = getCurrentWeekAndYear();

  // Helper for generating last 7 days
  const last7Days = useMemo(() => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, []);

  // Initialization
  useEffect(() => {
    const storedHaccp = localStorage.getItem('haccp_tasks');
    const storedPrep = localStorage.getItem('prep_tasks');
    const storedArchive = localStorage.getItem('haccp_archive');
    const storedAppliances = localStorage.getItem('haccp_appliances');
    const storedTempHistory = localStorage.getItem('haccp_temp_history');

    if (storedHaccp) setHaccpTasks(JSON.parse(storedHaccp));
    else setHaccpTasks(INITIAL_HACCP_TASKS.map(t => ({ ...t, weekNumber: currentWeek, year: currentYear })));

    if (storedPrep) setPrepTasks(JSON.parse(storedPrep));
    else setPrepTasks(INITIAL_PREP_TASKS);

    if (storedArchive) setArchive(JSON.parse(storedArchive));

    if (storedAppliances) setAppliances(JSON.parse(storedAppliances));
    else setAppliances(INITIAL_APPLIANCES);

    if (storedTempHistory) setTempHistory(JSON.parse(storedTempHistory));
  }, []);

  // Persistence
  useEffect(() => localStorage.setItem('haccp_tasks', JSON.stringify(haccpTasks)), [haccpTasks]);
  useEffect(() => localStorage.setItem('prep_tasks', JSON.stringify(prepTasks)), [prepTasks]);
  useEffect(() => localStorage.setItem('haccp_archive', JSON.stringify(archive)), [archive]);
  useEffect(() => localStorage.setItem('haccp_appliances', JSON.stringify(appliances)), [appliances]);
  useEffect(() => localStorage.setItem('haccp_temp_history', JSON.stringify(tempHistory)), [tempHistory]);

  // Actions - Temperature
  const handleUpdateTemperature = (appId: string, date: string, time: 'morning' | 'evening', value: string) => {
    const app = appliances.find(a => a.id === appId);
    if (!app) return;

    const numericValue = value === '' ? undefined : parseFloat(value);
    const readingId = `${appId}-${date}`;

    setTempHistory(prev => {
      const existingIdx = prev.findIndex(r => r.id === readingId);
      const newHistory = [...prev];

      if (existingIdx >= 0) {
        newHistory[existingIdx] = {
          ...newHistory[existingIdx],
          [time === 'morning' ? 'morningValue' : 'eveningValue']: numericValue
        };
      } else {
        newHistory.push({
          id: readingId,
          applianceId: appId,
          applianceName: app.name,
          date: date,
          [time === 'morning' ? 'morningValue' : 'eveningValue']: numericValue,
          weekNumber: currentWeek,
          year: currentYear
        });
      }
      return newHistory;
    });
  };

  const handleAddAppliance = () => {
    if (!newAppName.trim()) return;
    const newApp: Appliance = {
      id: `app-${Date.now()}`,
      name: newAppName,
      type: newAppType,
      targetTempMin: newAppMin,
      targetTempMax: newAppMax
    };
    setAppliances(prev => [...prev, newApp]);
    setNewAppName('');
    setIsAddingAppliance(false);
  };

  const handleExportTemps = () => {
    if (tempHistory.length === 0) {
      alert("Aucun relevé à exporter.");
      return;
    }
    const formatted = tempHistory
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(r => ({
        Date: r.date,
        Appareil: r.applianceName,
        Matin: r.morningValue ?? 'N/A',
        Soir: r.eveningValue ?? 'N/A',
        Semaine: r.weekNumber,
        Annee: r.year
      }));
    exportToCSV(formatted, `Releves-Temperatures-Total.csv`);
  };

  const handleExecuteHaccpExport = () => {
    if (!validatorFirstName.trim() || !validatorLastName.trim()) {
      alert("Veuillez renseigner votre nom et prénom avant l'export.");
      return;
    }

    if (archive.length === 0) {
      alert("Aucune archive à exporter.");
      return;
    }

    const formatted = archive.map(item => ({
      Tâche: item.title,
      Catégorie: item.category,
      Fréquence: item.frequency,
      Date: item.completedAt ? new Date(item.completedAt).toLocaleDateString('fr-FR') : 'N/A',
      Heure: item.completedAt ? new Date(item.completedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'N/A',
      Semaine: item.weekNumber,
      Année: item.year,
      'Validé par': `${validatorFirstName.toUpperCase()} ${validatorLastName}`
    }));

    exportToCSV(formatted, `Archives-HACCP-Export-W${currentWeek}.csv`);
    
    // Logic to reset tasks back to their original tab after export
    const restoredTasks = archive.map(task => ({
      ...task,
      isDone: false,
      completedAt: undefined,
      weekNumber: currentWeek, // Refresh week for current period
      year: currentYear
    }));

    setHaccpTasks(prev => {
      // Merge unique tasks to avoid duplicates if some are already there
      const existingIds = new Set(prev.map(t => t.id));
      const filteredRestored = restoredTasks.filter(rt => !existingIds.has(rt.id));
      return [...prev, ...filteredRestored];
    });

    setArchive([]); // Clear the archive
    setIsExportHaccpModalOpen(false);
    alert("Export réussi ! Les tâches ont été réinitialisées et replacées dans l'onglet HACCP.");
  };

  // Actions - HACCP
  const handleToggleHaccp = (id: string) => {
    const task = haccpTasks.find(t => t.id === id);
    if (!task) return;
    const updatedTask = { ...task, isDone: true, completedAt: new Date().toISOString() };
    setHaccpTasks(prev => prev.filter(t => t.id !== id));
    setArchive(prev => [updatedTask, ...prev]);
  };

  const resetHaccpTasks = () => {
    if (confirm("Voulez-vous réinitialiser les tâches HACCP pour une nouvelle session ?")) {
      setHaccpTasks(INITIAL_HACCP_TASKS.map(t => ({ 
        ...t, id: `${t.id}-${Date.now()}`, weekNumber: currentWeek, year: currentYear 
      })));
      setArchive([]);
    }
  };

  // Actions - Prep
  const moveToToday = (id: string) => {
    setPrepTasks(prev => prev.map(t => t.id === id ? { ...t, status: PrepStatus.TODAY } : t));
  };
  const togglePrepComplete = (id: string) => {
    setPrepTasks(prev => prev.map(t => t.id === id ? { ...t, status: t.status === PrepStatus.DONE ? PrepStatus.TODAY : PrepStatus.DONE, lastCompletedAt: new Date().toISOString() } : t));
  };
  const resetPrepDay = () => {
    if (confirm("Réinitialiser le planning de préparation pour aujourd'hui ?")) {
      setPrepTasks(prev => prev.map(t => ({ ...t, status: PrepStatus.MASTER })));
    }
  };

  const handleOpenEdit = (task: HACCPTask | PrepTask) => {
    setEditingTask(task);
    setNewTaskTitle(task.title);
    setNewTaskCategory(task.category);
    if ('frequency' in task) {
      setNewTaskFrequency(task.frequency);
    }
    setIsAddingTask(true);
  };

  const handleSaveTask = () => {
    if (!newTaskTitle.trim()) return;

    if (editingTask) {
      // Logic for editing
      if ('frequency' in editingTask) {
        // Edit HACCP task
        setHaccpTasks(prev => prev.map(t => t.id === editingTask.id ? { 
          ...t, 
          title: newTaskTitle, 
          category: newTaskCategory as any, 
          frequency: newTaskFrequency 
        } : t));
      } else {
        // Edit Prep task
        setPrepTasks(prev => prev.map(t => t.id === editingTask.id ? { 
          ...t, 
          title: newTaskTitle, 
          category: newTaskCategory as any 
        } : t));
      }
    } else {
      // Logic for adding
      if (activeTab === 'prep') {
        const newTask: PrepTask = { id: `custom-p-${Date.now()}`, title: newTaskTitle, category: (newTaskCategory || 'Alimentaire') as any, status: PrepStatus.MASTER };
        setPrepTasks(prev => [...prev, newTask]);
      } else if (activeTab === 'haccp') {
        const newTask: HACCPTask = { id: `custom-h-${Date.now()}`, title: newTaskTitle, category: (newTaskCategory || 'Other') as any, frequency: newTaskFrequency, isDone: false, weekNumber: currentWeek, year: currentYear };
        setHaccpTasks(prev => [...prev, newTask]);
        setHaccpFrequencyFilter(newTaskFrequency);
      }
    }

    closeTaskModal();
  };

  const handleDeleteTask = () => {
    if (!editingTask) return;
    if (confirm("Supprimer définitivement cette tâche ?")) {
      if ('frequency' in editingTask) {
        setHaccpTasks(prev => prev.filter(t => t.id !== editingTask.id));
      } else {
        setPrepTasks(prev => prev.filter(t => t.id !== editingTask.id));
      }
      closeTaskModal();
    }
  };

  const closeTaskModal = () => {
    setNewTaskTitle('');
    setNewTaskCategory('');
    setNewTaskFrequency('Quotidien');
    setEditingTask(null);
    setIsAddingTask(false);
  };

  // Filters
  const prepTodayList = useMemo(() => prepTasks.filter(t => t.status === PrepStatus.TODAY || t.status === PrepStatus.DONE), [prepTasks]);
  const prepMasterAlimentaire = useMemo(() => prepTasks.filter(t => t.status === PrepStatus.MASTER && t.category === 'Alimentaire'), [prepTasks]);
  const prepMasterAnnexes = useMemo(() => prepTasks.filter(t => t.status === PrepStatus.MASTER && t.category === 'Annexes'), [prepTasks]);
  
  const filteredHaccpTasks = useMemo(() => haccpTasks.filter(task => task.frequency === haccpFrequencyFilter), [haccpTasks, haccpFrequencyFilter]);
  
  const haccpCategories = ['Cleaning', 'Temperature', 'Delivery', 'Storage', 'Other'];
  const prepCategories = ['Alimentaire', 'Annexes'];
  const frequencies: HaccpFrequency[] = ['Quotidien', 'Hebdomadaire', 'Mensuel'];

  const selectedAppliance = useMemo(() => appliances.find(a => a.id === selectedApplianceId), [appliances, selectedApplianceId]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-indigo-700 text-white p-4 flex justify-between items-center shadow-lg">
        <h1 className="font-bold text-lg flex items-center gap-2"><ChefHat size={24} /> Snack Hub</h1>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">{sidebarOpen ? <X /> : <Menu />}</button>
      </div>

      {/* Sidebar Navigation */}
      <nav className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform fixed md:static inset-0 z-50 bg-white w-64 border-r border-slate-200 flex flex-col shadow-xl md:shadow-none`}>
        <div className="hidden md:flex p-6 border-b border-slate-100 items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg text-white"><ChefHat size={28} /></div>
          <div>
            <h1 className="font-bold text-slate-800 leading-none">Snack Hub</h1>
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Parallele</span>
          </div>
        </div>

        <div className="p-4 flex-1 space-y-2 overflow-y-auto">
          <button onClick={() => { setActiveTab('haccp'); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'haccp' ? 'bg-indigo-50 text-indigo-700 font-semibold border-l-4 border-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}>
            <ClipboardList size={20} /> HACCP Hygiene
          </button>
          <button onClick={() => { setActiveTab('temperature'); setSidebarOpen(false); setSelectedApplianceId(null); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'temperature' ? 'bg-indigo-50 text-indigo-700 font-semibold border-l-4 border-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}>
            <Thermometer size={20} /> Températures
          </button>
          <button onClick={() => { setActiveTab('prep'); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'prep' ? 'bg-indigo-50 text-indigo-700 font-semibold border-l-4 border-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}>
            <ChefHat size={20} /> Mise en place
          </button>
          <button onClick={() => { setActiveTab('archive'); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'archive' ? 'bg-indigo-50 text-indigo-700 font-semibold border-l-4 border-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}>
            <History size={20} /> Archives
          </button>
        </div>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
            <Calendar size={20} className="text-slate-400" />
            <div>
              <p className="text-xs text-slate-500 font-medium">Semaine Actuelle</p>
              <p className="text-sm font-bold text-slate-700">W{currentWeek} - {currentYear}</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          
          {/* HACCP TAB */}
          {activeTab === 'haccp' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Suivi HACCP</h2>
                  <p className="text-slate-500">Tâches d'hygiène obligatoires.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => { setEditingTask(null); setIsAddingTask(true); }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-all shadow-md">
                    <Plus size={16} /> Ajouter une tâche
                  </button>
                  <button onClick={resetHaccpTasks} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-medium transition-colors">
                    Réinitialiser
                  </button>
                </div>
              </div>
              <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                {frequencies.map((freq) => (
                  <button key={freq} onClick={() => setHaccpFrequencyFilter(freq)} className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold transition-all ${haccpFrequencyFilter === freq ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>{freq}</button>
                ))}
              </div>
              <div className="grid gap-3">
                {filteredHaccpTasks.map(task => (
                  <div key={task.id} className="group bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-indigo-400 flex items-center gap-4 transition-all hover:translate-x-1">
                    <div onClick={() => handleToggleHaccp(task.id)} className="shrink-0 cursor-pointer">
                      <Circle className="text-slate-300 group-hover:text-indigo-400" size={24} />
                    </div>
                    <div className="flex-1 cursor-pointer" onClick={() => handleToggleHaccp(task.id)}>
                      <h3 className="font-semibold text-slate-700">{task.title}</h3>
                      <div className="flex gap-2 items-center mt-1">
                        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[task.category]}`}>{task.category}</span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1"><Clock size={10} /> {task.frequency}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleOpenEdit(task)}
                      className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      <Pencil size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEMPERATURE TAB */}
          {activeTab === 'temperature' && (
            <div className="space-y-6">
              {!selectedApplianceId ? (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-800">Températures</h2>
                      <p className="text-slate-500">Sélectionnez un appareil pour saisir les relevés.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => setIsAddingAppliance(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-all shadow-md">
                        <Plus size={16} /> Ajouter Appareil
                      </button>
                      <button onClick={handleExportTemps} className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 text-sm font-medium transition-all shadow-md">
                        <Download size={16} /> Tout Exporter
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {appliances.map(app => (
                      <button
                        key={app.id}
                        onClick={() => setSelectedApplianceId(app.id)}
                        className="flex items-center justify-between p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-400 hover:shadow-md transition-all group text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <Thermometer size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800">{app.name}</h3>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{app.type} • {app.targetTempMin}/{app.targetTempMax}°C</p>
                          </div>
                        </div>
                        <ChevronRight className="text-slate-300 group-hover:text-indigo-400" />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setSelectedApplianceId(null)}
                      className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-slate-800">{selectedAppliance?.name}</h2>
                      <p className="text-slate-500">Saisie des relevés (7 derniers jours)</p>
                    </div>
                    <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-lg text-indigo-700 border border-indigo-100">
                      <Settings size={16} />
                      <span className="text-xs font-bold uppercase tracking-wider">{selectedAppliance?.targetTempMin}°C à {selectedAppliance?.targetTempMax}°C</span>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="grid grid-cols-4 bg-slate-50 border-b border-slate-200 px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      <div className="col-span-2">Date</div>
                      <div>Matin (°C)</div>
                      <div>Soir (°C)</div>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {last7Days.map(date => {
                        const reading = tempHistory.find(r => r.applianceId === selectedApplianceId && r.date === date);
                        const isToday = date === new Date().toISOString().split('T')[0];
                        
                        return (
                          <div key={date} className={`grid grid-cols-4 px-6 py-4 items-center ${isToday ? 'bg-indigo-50/30' : ''}`}>
                            <div className="col-span-2">
                              <p className="text-sm font-bold text-slate-700">
                                {new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                                {isToday && <span className="ml-2 text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">Aujourd'hui</span>}
                              </p>
                              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-tighter">{date}</p>
                            </div>
                            <div className="pr-4">
                              <input 
                                type="number" 
                                step="0.1"
                                placeholder="--"
                                value={reading?.morningValue ?? ''}
                                onChange={(e) => handleUpdateTemperature(selectedApplianceId!, date, 'morning', e.target.value)}
                                className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-bold text-center ${
                                  reading?.morningValue !== undefined && selectedAppliance && (reading.morningValue < selectedAppliance.targetTempMin || reading.morningValue > selectedAppliance.targetTempMax)
                                    ? 'border-red-300 text-red-600 bg-red-50' 
                                    : 'border-slate-200 text-slate-700'
                                }`}
                              />
                            </div>
                            <div>
                              <input 
                                type="number" 
                                step="0.1"
                                placeholder="--"
                                value={reading?.eveningValue ?? ''}
                                onChange={(e) => handleUpdateTemperature(selectedApplianceId!, date, 'evening', e.target.value)}
                                className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm font-bold text-center ${
                                  reading?.eveningValue !== undefined && selectedAppliance && (reading.eveningValue < selectedAppliance.targetTempMin || reading.eveningValue > selectedAppliance.targetTempMax)
                                    ? 'border-red-300 text-red-600 bg-red-50' 
                                    : 'border-slate-200 text-slate-700'
                                }`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PREPARATION TAB */}
          {activeTab === 'prep' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Mise en place</h2>
                  <p className="text-slate-500">Gérez votre flux de travail quotidien.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingTask(null); setIsAddingTask(true); }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-all shadow-md">
                    <Plus size={16} /> Ajouter une tâche
                  </button>
                  <button onClick={resetPrepDay} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-red-600 rounded-lg hover:bg-red-50 text-sm font-medium transition-colors">
                    <Trash2 size={16} /> Finir Service
                  </button>
                </div>
              </div>

              <section className="space-y-4">
                <h3 className="text-lg font-bold text-slate-700">À faire aujourd'hui <span className="ml-2 bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full text-xs font-bold">{prepTodayList.length}</span></h3>
                {prepTodayList.length > 0 ? (
                  <div className="grid gap-3">
                    {prepTodayList.map(task => (
                      <div key={task.id} className={`bg-white p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${task.status === PrepStatus.DONE ? 'border-green-100 bg-green-50 opacity-60' : 'border-indigo-100 shadow-sm hover:border-indigo-300'}`}>
                        <div onClick={() => togglePrepComplete(task.id)} className="shrink-0 cursor-pointer">
                          {task.status === PrepStatus.DONE ? <CheckCircle2 className="text-green-500" size={24} /> : <Circle className="text-indigo-400" size={24} />}
                        </div>
                        <div className="flex-1 cursor-pointer" onClick={() => togglePrepComplete(task.id)}>
                          <h3 className={`font-semibold ${task.status === PrepStatus.DONE ? 'text-slate-500 line-through' : 'text-slate-800'}`}>{task.title}</h3>
                          <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[task.category]}`}>{task.category}</span>
                        </div>
                        <button 
                          onClick={() => handleOpenEdit(task)}
                          className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Pencil size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : <div className="bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-500 italic">Sélectionnez des tâches dans le catalogue ci-dessous.</div>}
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Catalog Alimentaire */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-700">
                    <Utensils size={20} />
                    <h3 className="text-lg font-bold">Préparation Alimentaire</h3>
                  </div>
                  <div className="grid gap-3">
                    {prepMasterAlimentaire.map(task => (
                      <div key={task.id} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md flex items-center justify-between transition-all group">
                        <div onClick={() => moveToToday(task.id)} className="flex-1 cursor-pointer font-medium text-slate-700">{task.title}</div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleOpenEdit(task)} className="p-2 text-slate-300 hover:text-indigo-600 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                            <Pencil size={16} />
                          </button>
                          <div onClick={() => moveToToday(task.id)} className="cursor-pointer p-1">
                            <Plus size={18} className="text-slate-300 group-hover:text-indigo-50" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Catalog Annexes */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-amber-600">
                    <ClipboardList size={20} />
                    <h3 className="text-lg font-bold">Tâches Annexes</h3>
                  </div>
                  <div className="grid gap-3">
                    {prepMasterAnnexes.map(task => (
                      <div key={task.id} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md flex items-center justify-between transition-all group">
                        <div onClick={() => moveToToday(task.id)} className="flex-1 cursor-pointer font-medium text-slate-700">{task.title}</div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleOpenEdit(task)} className="p-2 text-slate-300 hover:text-amber-600 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                            <Pencil size={16} />
                          </button>
                          <div onClick={() => moveToToday(task.id)} className="cursor-pointer p-1">
                            <Plus size={18} className="text-slate-300 group-hover:text-amber-50" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ARCHIVE TAB */}
          {activeTab === 'archive' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div><h2 className="text-2xl font-bold text-slate-800">Archives & Rapports</h2><p className="text-slate-500">Historique complet des opérations.</p></div>
                <div className="flex gap-2">
                  <button onClick={() => setIsExportHaccpModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-all shadow-md"><FileSpreadsheet size={16} /> Export HACCP</button>
                  <button onClick={handleExportTemps} className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 text-sm font-medium transition-all shadow-md"><Thermometer size={16} /> Export Temp</button>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr><th className="px-6 py-4 font-bold text-slate-600 text-xs uppercase">Action</th><th className="px-6 py-4 font-bold text-slate-600 text-xs uppercase text-right">Date / Semaine</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {archive.map(item => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4"><div className="font-medium text-slate-800">{item.title}</div><span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.frequency} • {item.category}</span></td>
                        <td className="px-6 py-4 text-right text-slate-500 font-mono text-xs">{new Date(item.completedAt!).toLocaleDateString('fr-FR')} (W{item.weekNumber})</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Task Modal */}
      {isAddingTask && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50">
              <h3 className="font-bold text-indigo-900 text-lg">
                {editingTask ? 'Modifier la tâche' : (activeTab === 'haccp' ? 'Nouvelle Tâche HACCP' : 'Nouvelle Tâche de Prep')}
              </h3>
              <button onClick={closeTaskModal} className="text-indigo-400 hover:text-indigo-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Titre de la tâche</label>
                <input type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="Nom..." className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all" autoFocus />
              </div>
              
              {(editingTask && 'frequency' in editingTask) || (!editingTask && activeTab === 'haccp') ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fréquence</label>
                  <div className="grid grid-cols-3 gap-2">
                    {frequencies.map(f => <button key={f} onClick={() => setNewTaskFrequency(f)} className={`px-2 py-2 rounded-lg text-[10px] font-bold border transition-all ${newTaskFrequency === f ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>{f}</button>)}
                  </div>
                </div>
              ) : null}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sous-catégorie</label>
                <div className="grid grid-cols-2 gap-2">
                  {( (editingTask && 'frequency' in editingTask) || (!editingTask && activeTab === 'haccp') ? haccpCategories : prepCategories).map(cat => (
                    <button key={cat} onClick={() => setNewTaskCategory(cat)} className={`px-3 py-2 rounded-lg text-[10px] font-bold border transition-all ${newTaskCategory === cat ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>{cat}</button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <div className="flex gap-3">
                  <button onClick={closeTaskModal} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors">Annuler</button>
                  <button onClick={handleSaveTask} className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-md hover:bg-indigo-700 transition-all">
                    {editingTask ? 'Enregistrer' : 'Ajouter'}
                  </button>
                </div>
                {editingTask && (
                  <button onClick={handleDeleteTask} className="w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2">
                    <Trash2 size={16} /> Supprimer la tâche
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Appliance Modal */}
      {isAddingAppliance && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50">
              <h3 className="font-bold text-indigo-900 text-lg">Nouvel Appareil</h3>
              <button onClick={() => setIsAddingAppliance(false)} className="text-indigo-400 hover:text-indigo-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <input type="text" value={newAppName} onChange={(e) => setNewAppName(e.target.value)} placeholder="Nom (ex: Frigo Boissons)..." className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" autoFocus />
              <div className="grid grid-cols-3 gap-2">
                {['Fridge', 'Freezer', 'Cellar'].map(type => <button key={type} onClick={() => setNewAppType(type as any)} className={`px-2 py-2 rounded-lg text-[10px] font-bold border ${newAppType === type ? 'bg-indigo-600 text-white' : 'bg-white'}`}>{type}</button>)}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-[10px] font-bold text-slate-400 uppercase">Temp Min (°C)</label><input type="number" value={newAppMin} onChange={(e) => setNewAppMin(parseFloat(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" /></div>
                <div><label className="text-[10px] font-bold text-slate-400 uppercase">Temp Max (°C)</label><input type="number" value={newAppMax} onChange={(e) => setNewAppMax(parseFloat(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl" /></div>
              </div>
              <div className="flex gap-3 pt-4"><button onClick={() => setIsAddingAppliance(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-semibold">Annuler</button><button onClick={handleAddAppliance} className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold">Créer</button></div>
            </div>
          </div>
        </div>
      )}

      {/* Export HACCP Confirmation Modal */}
      {isExportHaccpModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50">
              <div className="flex items-center gap-2 text-indigo-900">
                <UserCheck size={24} />
                <h3 className="font-bold text-lg">Identification Responsable</h3>
              </div>
              <button onClick={() => setIsExportHaccpModalOpen(false)} className="text-indigo-400 hover:text-indigo-600"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-5">
              <p className="text-sm text-slate-500 leading-relaxed">
                Veuillez renseigner votre identité pour certifier le rapport d'exportation HACCP (Quotidien, Hebdo, Mensuel).
              </p>
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prénom</label>
                  <input 
                    type="text" 
                    value={validatorFirstName}
                    onChange={(e) => setValidatorFirstName(e.target.value)}
                    placeholder="ex: Jean"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    autoFocus
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nom</label>
                  <input 
                    type="text" 
                    value={validatorLastName}
                    onChange={(e) => setValidatorLastName(e.target.value)}
                    placeholder="ex: DUPONT"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setIsExportHaccpModalOpen(false)}
                  className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
                >
                  Annuler
                </button>
                <button 
                  onClick={handleExecuteHaccpExport}
                  disabled={!validatorFirstName.trim() || !validatorLastName.trim()}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold shadow-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Confirmer l'Export
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
