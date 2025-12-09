import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X, BarChart } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ACTIVITY_CATEGORIES, MAX_MINUTES_PER_DAY } from '../lib/constants';
import type { Activity } from '../lib/database.types';

interface ActivityTrackerProps {
  onShowAnalytics: (date: string) => void;
}

export function ActivityTracker({ onShowAnalytics }: ActivityTrackerProps) {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newActivity, setNewActivity] = useState({
    title: '',
    category: 'Work',
    duration: ''
  });

  const [editForm, setEditForm] = useState({
    title: '',
    category: '',
    duration: ''
  });

  const totalMinutes = activities.reduce((sum, activity) => sum + activity.duration, 0);
  const remainingMinutes = MAX_MINUTES_PER_DAY - totalMinutes;

  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [selectedDate, user]);

  const fetchActivities = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('date', selectedDate)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setActivities(data);
    }
    setLoading(false);
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();

    const duration = parseInt(newActivity.duration);
    if (duration <= 0 || duration > remainingMinutes) {
      alert(`Please enter a valid duration (1-${remainingMinutes} minutes)`);
      return;
    }

    const { error } = await supabase.from('activities').insert({
      user_id: user!.id,
      date: selectedDate,
      title: newActivity.title,
      category: newActivity.category,
      duration: duration
    });

    if (!error) {
      setNewActivity({ title: '', category: 'Work', duration: '' });
      fetchActivities();
    }
  };

  const handleUpdateActivity = async (id: string) => {
    const duration = parseInt(editForm.duration);
    const currentActivity = activities.find(a => a.id === id);
    const otherActivitiesTotal = activities
      .filter(a => a.id !== id)
      .reduce((sum, a) => sum + a.duration, 0);

    if (duration <= 0 || otherActivitiesTotal + duration > MAX_MINUTES_PER_DAY) {
      alert(`Invalid duration. Maximum allowed: ${MAX_MINUTES_PER_DAY - otherActivitiesTotal} minutes`);
      return;
    }

    const { error } = await supabase
      .from('activities')
      .update({
        title: editForm.title,
        category: editForm.category,
        duration: duration,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (!error) {
      setEditingId(null);
      fetchActivities();
    }
  };

  const handleDeleteActivity = async (id: string) => {
    if (confirm('Are you sure you want to delete this activity?')) {
      const { error } = await supabase.from('activities').delete().eq('id', id);
      if (!error) {
        fetchActivities();
      }
    }
  };

  const startEditing = (activity: Activity) => {
    setEditingId(activity.id);
    setEditForm({
      title: activity.title,
      category: activity.category,
      duration: activity.duration.toString()
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({ title: '', category: '', duration: '' });
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Activity Tracker</h2>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-blue-600 font-medium mb-1">Total Logged</div>
            <div className="text-2xl font-bold text-blue-900">{formatTime(totalMinutes)}</div>
          </div>
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <div className="text-sm text-green-600 font-medium mb-1">Remaining</div>
            <div className="text-2xl font-bold text-green-900">{formatTime(remainingMinutes)}</div>
          </div>
          <div className="bg-cyan-50 rounded-xl p-4 border border-cyan-100">
            <div className="text-sm text-cyan-600 font-medium mb-1">Activities</div>
            <div className="text-2xl font-bold text-cyan-900">{activities.length}</div>
          </div>
        </div>

        {totalMinutes > 0 && (
          <button
            onClick={() => onShowAnalytics(selectedDate)}
            className="w-full mb-6 bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <BarChart className="w-5 h-5" />
            Analyze This Day
          </button>
        )}

        <form onSubmit={handleAddActivity} className="mb-8 p-6 bg-gray-50 rounded-xl">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Activity</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Activity title"
              value={newActivity.title}
              onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
              required
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <select
              value={newActivity.category}
              onChange={(e) => setNewActivity({ ...newActivity, category: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {ACTIVITY_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Minutes"
              value={newActivity.duration}
              onChange={(e) => setNewActivity({ ...newActivity, duration: e.target.value })}
              required
              min="1"
              max={remainingMinutes}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={remainingMinutes <= 0}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-5 h-5" />
              Add
            </button>
          </div>
          {remainingMinutes <= 0 && (
            <p className="text-red-600 text-sm mt-2">
              No time remaining for this day. Delete an activity to add more.
            </p>
          )}
        </form>

        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading activities...</div>
          ) : activities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No activities logged for this day. Start adding activities!
            </div>
          ) : (
            activities.map((activity) => (
              <div
                key={activity.id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                {editingId === activity.id ? (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <select
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      {ACTIVITY_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={editForm.duration}
                      onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg"
                      min="1"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateActivity(activity.id)}
                        className="flex-1 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-1"
                      >
                        <Save className="w-4 h-4" />
                        Save
                      </button>
                      <button
                        onClick={cancelEditing}
                        className="flex-1 bg-gray-400 text-white px-3 py-2 rounded-lg hover:bg-gray-500 transition-colors flex items-center justify-center gap-1"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{activity.title}</h4>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                        <span className="px-2 py-1 bg-gray-100 rounded">{activity.category}</span>
                        <span className="font-medium">{formatTime(activity.duration)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditing(activity)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteActivity(activity.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
