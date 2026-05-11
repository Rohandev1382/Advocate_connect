import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { CloseIcon } from './icons';
import Button from './Button';
import { User } from '../types';

interface ProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
    const { user, updateUserProfile } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (user) {
            setName(user.name);
            setPreviewUrl(null);
            setSelectedFile(null);
            setError(null);
        }
    }, [isOpen, user]);

    if (!isOpen || !user) return null;

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setError('Please select a valid image file (PNG, JPG).');
                return;
            }
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                setError('File size cannot exceed 2MB.');
                return;
            }

            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setError(null);
        }
    };

    const handleSave = () => {
        const updates: Partial<User> = {};
        let needsUpdate = false;

        if (name.trim() && name !== user.name) {
            updates.name = name.trim();
            needsUpdate = true;
        }

        if (selectedFile) {
            const reader = new FileReader();
            reader.onloadend = () => {
                updates.avatarUrl = reader.result as string;
                updateUserProfile(updates);
                onClose();
            };
            reader.readAsDataURL(selectedFile);
        } else {
            if (needsUpdate) {
                updateUserProfile(updates);
            }
            onClose();
        }
    };
    
    const triggerFileSelect = () => fileInputRef.current?.click();

    const canSave = selectedFile || (name.trim() && name !== user.name);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                    <CloseIcon />
                </button>
                <h3 className="text-2xl font-bold text-slate-800 mb-6">Update Profile</h3>
                
                <div className="flex flex-col items-center space-y-4">
                    <div className="w-40 h-40 rounded-full overflow-hidden bg-slate-200 ring-4 ring-teal-200 flex items-center justify-center">
                        <img 
                            src={previewUrl || user.avatarUrl} 
                            alt="Profile Preview" 
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <Button variant="secondary" onClick={triggerFileSelect} size="sm">
                        Change Photo
                    </Button>
                    <input
                        type="file"
                        accept="image/png, image/jpeg"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                    />
                    {error && <p className="text-sm text-red-600 text-center">{error}</p>}
                </div>
                
                <div className="mt-6 w-full">
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700">Name</label>
                    <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-sm placeholder-slate-400
                        focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                </div>

                <div className="mt-8 flex justify-end space-x-3 border-t pt-4">
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={!canSave}>
                        Save Changes
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ProfileModal;