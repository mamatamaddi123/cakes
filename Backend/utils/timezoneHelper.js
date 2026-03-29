// utils/timezoneHelper.js
export const convertToLocalTime = (utcDateString) => {
  if (!utcDateString) return null;
  
  const date = new Date(utcDateString);
  
  // Get Indian Standard Time (IST = UTC+5:30)
  const options = {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  };
  
  return date.toLocaleString('en-IN', options);
};

export const formatTimeAgoIST = (utcDateString) => {
  if (!utcDateString) return 'Just now';
  
  const date = new Date(utcDateString);
  const now = new Date();
  
  // Convert both to IST by adding 5.5 hours
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(date.getTime() + istOffset);
  const istNow = new Date(now.getTime() + istOffset);
  
  const seconds = Math.floor((istNow - istDate) / 1000);
  
  if (seconds < 60) return `${seconds} seconds ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  return `${Math.floor(seconds / 86400)} days ago`;
};

export const getCurrentISTTimestamp = () => {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(now.getTime() + istOffset);
  return istTime.toISOString().slice(0, 19).replace('T', ' ');
};