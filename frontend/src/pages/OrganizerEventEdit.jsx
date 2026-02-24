import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../api';

const OrganizerEventEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(isEditMode);
  const [formData, setFormData] = useState({
    name: '', description: '', type: 'Normal', eligibility: 'All',
    registrationLimit: 0, registrationFee: 0,
    eventStartDate: '', eventEndDate: '', registrationDeadline: '',
    tags: [], status: 'Draft',
    formFields: [], 
    merchItems: []
  });

  const [participantsCount, setParticipantsCount] = useState(0);
  const AVAILABLE_TAGS = ['Technical', 'Cultural', 'Sports', 'Art', 'Music', 'Coding', 'Gaming', 'Literature', 'Dance', 'Photography'];

  
  useEffect(() => {
    if (formData.type === 'Normal') {
      setFormData(prev => ({ ...prev, merchItems: [] }));
    } else if (formData.type === 'Merchandise') {
      
      setFormData(prev => ({ ...prev, formFields: [], registrationLimit: 0, registrationFee: 0, registrationDeadline: '' })); 
    }
  }, [formData.type]);

  useEffect(() => {
    if (isEditMode) {
      const fetchEvent = async () => {
        try {
          const { data } = await API.get(`/events/${id}`);
          const formatDate = (d) => d ? new Date(d).toISOString().split('T')[0] : '';
          
          setFormData({
            ...data,
            eventStartDate: formatDate(data.eventStartDate),
            eventEndDate: formatDate(data.eventEndDate),
            registrationDeadline: formatDate(data.registrationDeadline),
            tags: data.tags || [],
            formFields: data.formFields || [],
            merchItems: data.merchItems || []
          });
          setParticipantsCount(data.participants?.length || 0);
        } catch (error) {
          alert("Failed to fetch event data");
        } finally {
          setLoading(false);
        }
      };
      fetchEvent();
    }
  }, [id, isEditMode]);

  
  const addField = () => setFormData({ ...formData, formFields: [...formData.formFields, { label: '', fieldType: 'text', required: false, options: [] }] });
  
  const removeField = (index) => {
    const updated = [...formData.formFields];
    updated.splice(index, 1);
    setFormData({ ...formData, formFields: updated });
  };

  const updateField = (index, key, value) => {
    const updated = [...formData.formFields];
    updated[index][key] = value;
    setFormData({ ...formData, formFields: updated });
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  
  const toggleTag = (tag) => {
    const newTags = formData.tags.includes(tag) ? formData.tags.filter(t => t !== tag) : [...formData.tags, tag];
    setFormData({ ...formData, tags: newTags });
  };

  const handleSave = async (statusOverride) => {
    try {
      const payload = { ...formData };
      if (statusOverride) payload.status = statusOverride;

      
      if (payload.type === 'Merchandise') {
        payload.registrationDeadline = payload.eventEndDate;
      }

      if (isEditMode) {
        await API.put(`/events/${id}`, payload);
        alert('Event Updated Successfully!');
      } else {
        await API.post('/events', payload);
        alert('Event Created Successfully!');
      }
      navigate('/organizer-dashboard');
    } catch (error) {
      alert('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div className="p-8 text-white text-center">Loading...</div>;

  
  const isPublished = formData.status === 'Published';
  const isFullyLocked = formData.status === 'Ongoing' || formData.status === 'Closed';
  const isCoreLocked = isPublished || isFullyLocked; 
  const isFormLocked = participantsCount > 0; 

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-blue-400">{isEditMode ? `Edit Event: ${formData.name}` : 'Create New Event'}</h1>
          <span className={`px-3 py-1 rounded font-bold uppercase ${formData.status === 'Draft' ? 'bg-yellow-900 text-yellow-200' : 'bg-green-900 text-green-200'}`}>
            {formData.status}
          </span>
        </div>

        <div className="space-y-8">
          
          {}
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-4 border-b border-gray-700 pb-2">1. Basic Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Event Name</label>
                <input name="name" value={formData.name} onChange={handleChange} disabled={isCoreLocked} className="w-full bg-gray-700 p-2 rounded disabled:opacity-50" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Type</label>
                <select name="type" value={formData.type} onChange={handleChange} disabled={isCoreLocked} className="w-full bg-gray-700 p-2 rounded disabled:opacity-50">
                  <option value="Normal">Normal</option>
                  <option value="Merchandise">Merchandise</option>
                </select>
              </div>
              <div className="col-span-full">
                <label className="block text-sm text-gray-400 mb-1">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} disabled={isFullyLocked} rows="3" className="w-full bg-gray-700 p-2 rounded disabled:opacity-50" />
              </div>
            </div>
          </div>

          {}
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
            <h2 className="text-xl font-bold mb-4 border-b border-gray-700 pb-2">2. Schedule & Limits</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  {formData.type === 'Merchandise' ? 'Sale Starts' : 'Start Date'}
                </label>
                <input type="date" name="eventStartDate" value={formData.eventStartDate} onChange={handleChange} disabled={isCoreLocked} className="w-full bg-gray-700 p-2 rounded disabled:opacity-50" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">
                   {formData.type === 'Merchandise' ? 'Sale Ends' : 'End Date'}
                </label>
                <input type="date" name="eventEndDate" value={formData.eventEndDate} onChange={handleChange} disabled={isCoreLocked} className="w-full bg-gray-700 p-2 rounded disabled:opacity-50" />
              </div>
              
              {}
              {formData.type === 'Normal' && (
                <>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Registration Deadline</label>
                    <input type="date" name="registrationDeadline" value={formData.registrationDeadline} onChange={handleChange} disabled={isFullyLocked} className="w-full bg-gray-700 p-2 rounded disabled:opacity-50" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Limit (0=Unlimited)</label>
                    <input type="number" name="registrationLimit" value={formData.registrationLimit} onChange={handleChange} disabled={isFullyLocked} className="w-full bg-gray-700 p-2 rounded disabled:opacity-50" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Fee (₹)</label>
                    <input type="number" name="registrationFee" value={formData.registrationFee} onChange={handleChange} disabled={isCoreLocked} className="w-full bg-gray-700 p-2 rounded disabled:opacity-50" />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm text-gray-400 mb-1">Eligibility</label>
                <select name="eligibility" value={formData.eligibility} onChange={handleChange} disabled={isCoreLocked} className="w-full bg-gray-700 p-2 rounded disabled:opacity-50">
                  <option value="All">All</option>
                  <option value="IIIT">IIIT Only</option>
                  <option value="Non-IIIT">Non-IIIT Only</option>
                </select>
              </div>
            </div>
            
            <div className="mt-4">
              <label className="block text-sm text-gray-400 mb-2">Tags</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_TAGS.map(tag => (
                  <button key={tag} type="button" onClick={() => !isCoreLocked && toggleTag(tag)} className={`px-3 py-1 rounded-full text-xs font-bold ${formData.tags.includes(tag) ? 'bg-blue-600' : 'bg-gray-700'} ${isCoreLocked ? 'cursor-not-allowed opacity-50' : ''}`}>
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {}
          {formData.type === 'Normal' && (
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
              <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                <h2 className="text-xl font-bold">3. Registration Form Builder</h2>
                {!isFormLocked && !isFullyLocked && (
                  <button onClick={addField} className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm font-bold">
                    + Add Field
                  </button>
                )}
              </div>
              
              {isFormLocked && <p className="text-yellow-400 text-sm mb-4">⚠️ Form is locked because users have already registered.</p>}

              <div className="space-y-4">
                {formData.formFields.map((field, idx) => (
                  <div key={idx} className="bg-gray-900 p-4 rounded border border-gray-700 flex flex-wrap gap-4 items-end">
                    <div className="flex-1">
                      <label className="text-xs text-gray-500 block mb-1">Question Label</label>
                      <input type="text" value={field.label} onChange={(e) => updateField(idx, 'label', e.target.value)} disabled={isFormLocked || isFullyLocked} className="w-full bg-gray-800 p-2 rounded border border-gray-600 text-sm" />
                    </div>
                    {}
                    {}
                    <div className="w-32">
                      <label className="text-xs text-gray-500 block mb-1">Type</label>
                      <select value={field.fieldType} onChange={(e) => updateField(idx, 'fieldType', e.target.value)} disabled={isFormLocked || isFullyLocked} className="w-full bg-gray-800 p-2 rounded border border-gray-600 text-sm">
                        <option value="text">Text Input</option>
                        <option value="number">Number</option>
                        <option value="dropdown">Dropdown</option>
                        <option value="checkbox">Checkbox</option>
                      </select>
                    </div>
                    <div className="w-20 flex items-center h-10">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={field.required} onChange={(e) => updateField(idx, 'required', e.target.checked)} disabled={isFormLocked || isFullyLocked} className="accent-blue-500" />
                        <span className="text-sm">Req?</span>
                      </label>
                    </div>
                    {(field.fieldType === 'dropdown' || field.fieldType === 'checkbox') && (
                      <div className="w-full">
                        <label className="text-xs text-gray-500 block mb-1">Options (comma separated)</label>
                        <input type="text" value={field.options?.join(',')} onChange={(e) => updateField(idx, 'options', e.target.value.split(','))} disabled={isFormLocked || isFullyLocked} className="w-full bg-gray-800 p-2 rounded border border-gray-600 text-sm" placeholder="Option A, Option B" />
                      </div>
                    )}
                    {!isFormLocked && !isFullyLocked && (
                      <button onClick={() => removeField(idx)} className="text-red-400 font-bold ml-auto">Delete</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          {formData.type === 'Merchandise' && (
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mt-6">
              <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                <h2 className="text-xl font-bold">3. Merchandise Items</h2>
                {!isFullyLocked && (
                  <button onClick={() => setFormData({ ...formData, merchItems: [...formData.merchItems, { itemName: '', price: 0, stock: 0 }] })} className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm font-bold">
                    + Add Item
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {formData.merchItems.map((item, idx) => (
                  <div key={idx} className="bg-gray-900 p-4 rounded border border-gray-700 flex gap-4 items-end">
                    <div className="flex-1">
                      <label className="text-xs text-gray-500 block mb-1">Item Name</label>
                      <input 
                        value={item.itemName} 
                        onChange={(e) => {
                          const updated = [...formData.merchItems];
                          updated[idx].itemName = e.target.value;
                          setFormData({ ...formData, merchItems: updated });
                        }}
                        disabled={isCoreLocked}
                        className="w-full bg-gray-800 p-2 rounded border border-gray-600" 
                      />
                    </div>
                    <div className="w-24">
                      <label className="text-xs text-gray-500 block mb-1">Price (₹)</label>
                      <input type="number" value={item.price} disabled={isCoreLocked} onChange={(e) => {
                          const updated = [...formData.merchItems];
                          updated[idx].price = Number(e.target.value);
                          setFormData({ ...formData, merchItems: updated });
                      }} className="w-full bg-gray-800 p-2 rounded border border-gray-600" />
                    </div>
                    <div className="w-24">
                      <label className="text-xs text-gray-500 block mb-1">Stock</label>
                      <input type="number" value={item.stock} disabled={isFullyLocked} onChange={(e) => {
                          const updated = [...formData.merchItems];
                          updated[idx].stock = Number(e.target.value);
                          setFormData({ ...formData, merchItems: updated });
                      }} className="w-full bg-gray-800 p-2 rounded border border-gray-600" />
                    </div>
                    {!isFullyLocked && (
                      <button onClick={() => {
                        const updated = [...formData.merchItems];
                        updated.splice(idx, 1);
                        setFormData({ ...formData, merchItems: updated });
                      }} className="text-red-400 font-bold">X</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          <div className="flex justify-between pt-6 border-t border-gray-700">
            <button onClick={() => navigate('/organizer-dashboard')} className="text-gray-400 hover:text-white px-6 py-3 font-bold">Cancel</button>
            <div className="flex gap-4">
              {!isPublished && !isFullyLocked && (
                <button onClick={() => handleSave('Draft')} className="bg-yellow-700 hover:bg-yellow-600 text-yellow-100 px-6 py-3 rounded font-bold transition">Save as Draft</button>
              )}
              {formData.status !== 'Closed' && (
                <button onClick={() => handleSave('Published')} className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded font-bold transition shadow-lg">
                  {isPublished ? 'Update Details' : 'Publish Event'}
                </button>
              )}
              {isPublished && (
                <button onClick={() => handleSave('Closed')} className="bg-red-700 hover:bg-red-600 text-white px-6 py-3 rounded font-bold transition">Close Event</button>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OrganizerEventEdit;