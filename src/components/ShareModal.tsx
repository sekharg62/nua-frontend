import React, { useState, useEffect } from 'react';
import { 
  X, 
  Link2, 
  Users, 
  Copy, 
  Check, 
  Loader2, 
  Trash2,
  Clock,
  Search,
  User
} from 'lucide-react';
import type { FileItem, Share, User as UserType, Permission } from '../types';
import { sharesApi, authApi } from '../api';
import { formatDateTime, copyToClipboard, isExpired } from '../utils/helpers';
import toast from 'react-hot-toast';

interface ShareModalProps {
  file: FileItem;
  onClose: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ file, onClose }) => {
  const [activeTab, setActiveTab] = useState<'user' | 'link'>('user');
  const [shares, setShares] = useState<Share[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // User share state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [userPermission, setUserPermission] = useState<Permission>('view');
  const [userExpiry, setUserExpiry] = useState('');
  
  // Link share state
  const [linkPermission, setLinkPermission] = useState<Permission>('view');
  const [linkExpiry, setLinkExpiry] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    loadShares();
  }, [file._id]);

  const loadShares = async () => {
    try {
      const data = await sharesApi.getFileShares(file._id);
      setShares(data);
    } catch {
      toast.error('Failed to load shares');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    try {
      const results = await authApi.searchUsers(query);
      setSearchResults(results);
    } catch {
      console.error('Search failed');
    } finally {
      setIsSearching(false);
    }
  };

  const handleShareWithUser = async () => {
    if (!selectedUser) return;
    
    setIsSaving(true);
    try {
      await sharesApi.shareWithUser({
        fileId: file._id,
        userId: selectedUser._id || selectedUser.id,
        permission: userPermission,
        expiresAt: userExpiry || undefined,
      });
      
      toast.success(`Shared with ${selectedUser.name}`);
      setSelectedUser(null);
      setSearchQuery('');
      setUserPermission('view');
      setUserExpiry('');
      loadShares();
    } catch (error) {
      toast.error('Failed to share file');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateShareLink = async () => {
    setIsSaving(true);
    try {
      const share = await sharesApi.shareViaLink({
        fileId: file._id,
        permission: linkPermission,
        expiresAt: linkExpiry || undefined,
      });
      
      toast.success('Share link created');
      setLinkPermission('view');
      setLinkExpiry('');
      loadShares();
      
      if (share.fullShareLink) {
        await copyToClipboard(share.fullShareLink);
        toast.success('Link copied to clipboard');
      }
    } catch (error) {
      toast.error('Failed to create share link');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyLink = async (share: Share) => {
    const link = share.fullShareLink || `${window.location.origin}/shared/${share.shareLink}`;
    const success = await copyToClipboard(link);
    if (success) {
      setCopiedLink(true);
      toast.success('Link copied');
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleRevokeShare = async (shareId: string) => {
    try {
      await sharesApi.revokeShare(shareId);
      toast.success('Share revoked');
      loadShares();
    } catch {
      toast.error('Failed to revoke share');
    }
  };

  const userShares = shares.filter(s => s.shareType === 'user');
  const linkShares = shares.filter(s => s.shareType === 'link');

  return (
    <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg min-h-[50vh] max-h-[90vh] overflow-hidden flex flex-col animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-dark-800">
          <div>
            <h2 className="text-xl font-display font-semibold">Share File</h2>
            <p className="text-sm text-dark-500 truncate mt-1">{file.originalName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-dark-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => setActiveTab('user')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all ${
              activeTab === 'user'
                ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                : 'bg-dark-800/50 text-dark-400 hover:text-dark-300'
            }`}
          >
            <Users className="w-4 h-4" />
            Share with Users
          </button>
          <button
            onClick={() => setActiveTab('link')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all ${
              activeTab === 'link'
                ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                : 'bg-dark-800/50 text-dark-400 hover:text-dark-300'
            }`}
          >
            <Link2 className="w-4 h-4" />
            Share via Link
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto mt-4 scrollbar-thin">
          {activeTab === 'user' ? (
            <div className="space-y-4 h-full ">
              {/* User search */}
              <div className="relative ">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
                <input
                  type="text"
                  placeholder="Search users by name or email..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="input pl-10"
                />
                
                {/* Search results dropdown */}
                {searchResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-dark-800 border border-dark-700 rounded-xl shadow-xl z-10 max-h-48 overflow-auto">
                    {searchResults.map((user) => (
                      <button
                        key={user._id || user.id}
                        onClick={() => {
                          setSelectedUser(user);
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-dark-700 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-dark-200">{user.name}</p>
                          <p className="text-sm text-dark-500">{user.email}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                
                {isSearching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                  </div>
                )}
              </div>

              {/* Selected user */}
              {selectedUser && (
                <div className="p-8 bg-dark-800/50 rounded-xl space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                      <span className="text-white font-medium">
                        {selectedUser.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{selectedUser.name}</p>
                      <p className="text-sm text-dark-500">{selectedUser.email}</p>
                    </div>
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="p-1.5 hover:bg-dark-700 rounded-lg"
                    >
                      <X className="w-4 h-4 text-dark-400" />
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-dark-400 mb-1 block">Permission</label>
                      <select
                        value={userPermission}
                        onChange={(e) => setUserPermission(e.target.value as Permission)}
                        className="input"
                      >
                        <option value="view">View only</option>
                        <option value="download">View & Download</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-dark-400 mb-1 block">Expires</label>
                      <input
                        type="datetime-local"
                        value={userExpiry}
                        onChange={(e) => setUserExpiry(e.target.value)}
                        className="input"
                      />
                    </div>
                  </div>
                  
                  <button
                    onClick={handleShareWithUser}
                    disabled={isSaving}
                    className="btn-primary w-full"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Share'
                    )}
                  </button>
                </div>
              )}

              {/* Existing user shares */}
              {userShares.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-dark-400">Shared with</h3>
                  {userShares.map((share) => (
                    <div
                      key={share._id}
                      className={`flex items-center gap-3 p-3 bg-dark-800/50 rounded-xl ${
                        isExpired(share.expiresAt) ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center">
                        <User className="w-4 h-4 text-dark-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {typeof share.sharedWith === 'object' ? share.sharedWith.name : 'User'}
                        </p>
                        <p className="text-xs text-dark-500">
                          {share.permission === 'download' ? 'Can download' : 'View only'}
                          {share.expiresAt && (
                            <span className="ml-2">
                              {isExpired(share.expiresAt) ? '(Expired)' : `• Expires ${formatDateTime(share.expiresAt)}`}
                            </span>
                          )}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRevokeShare(share._id)}
                        className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Create new link */}
              <div className="p-4 bg-dark-800/50 rounded-xl space-y-3">
                <h3 className="font-medium">Create new share link</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-dark-400 mb-1 block">Permission</label>
                    <select
                      value={linkPermission}
                      onChange={(e) => setLinkPermission(e.target.value as Permission)}
                      className="input"
                    >
                      <option value="view">View only</option>
                      <option value="download">View & Download</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-dark-400 mb-1 block">Expires</label>
                    <input
                      type="datetime-local"
                      value={linkExpiry}
                      onChange={(e) => setLinkExpiry(e.target.value)}
                      className="input"
                    />
                  </div>
                </div>
                <button
                  onClick={handleCreateShareLink}
                  disabled={isSaving}
                  className="btn-primary w-full"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Link2 className="w-4 h-4" />
                      Generate Link
                    </>
                  )}
                </button>
              </div>

              {/* Existing links */}
              {linkShares.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-dark-400">Active links</h3>
                  {linkShares.map((share) => (
                    <div
                      key={share._id}
                      className={`flex items-center gap-3 p-3 bg-dark-800/50 rounded-xl ${
                        isExpired(share.expiresAt) ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                        <Link2 className="w-4 h-4 text-primary-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate font-mono">
                          {share.shareLink?.slice(0, 16)}...
                        </p>
                        <div className="flex items-center gap-2 text-xs text-dark-500">
                          <span>{share.permission === 'download' ? 'Can download' : 'View only'}</span>
                          {share.expiresAt && (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>
                                {isExpired(share.expiresAt) ? 'Expired' : formatDateTime(share.expiresAt)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopyLink(share)}
                        className="p-1.5 hover:bg-dark-700 rounded-lg transition-colors"
                      >
                        {copiedLink ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-dark-400" />
                        )}
                      </button>
                      <button
                        onClick={() => handleRevokeShare(share._id)}
                        className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareModal;

