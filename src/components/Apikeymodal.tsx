import React, { useState } from 'react';
import { X, Copy, Check, AlertCircle, Key } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  apiSecret: string;
  onConfirm: (apiKey: string, apiSecret: string) => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  apiKey,
  apiSecret,
  onConfirm,
}) => {
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async (text: string, type: 'key' | 'secret') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'key') {
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2000);
      } else {
        setCopiedSecret(true);
        setTimeout(() => setCopiedSecret(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleConfirm = () => {
    onConfirm(apiKey, apiSecret);
    onClose();
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '16px',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          // Prevent closing when clicking outside
        }
      }}
    >
      <div 
        style={{
          background: 'var(--theme-bg-secondary)',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          border: '1px solid var(--theme-border-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          style={{
            padding: '24px',
            borderBottom: '1px solid var(--theme-border-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div 
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'var(--theme-emerald-500)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Key className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 
                style={{
                  fontSize: '20px',
                  fontWeight: 600,
                  color: 'var(--theme-text-primary)',
                  margin: 0,
                }}
              >
                API Keys Generated Successfully
              </h2>
              <p 
                style={{
                  fontSize: '14px',
                  color: 'var(--theme-text-secondary)',
                  margin: '4px 0 0 0',
                }}
              >
                Save these credentials securely
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '24px' }}>
          {/* Warning Alert */}
          <div 
            style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'rgba(251, 146, 60, 0.1)',
              border: '1px solid rgba(251, 146, 60, 0.3)',
              marginBottom: '24px',
              display: 'flex',
              gap: '12px',
            }}
          >
            <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0" style={{ marginTop: '2px' }} />
            <div>
              <h4 
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: 'var(--theme-text-primary)',
                  margin: '0 0 4px 0',
                }}
              >
                Important: Save Your Credentials
              </h4>
              <p 
                style={{
                  fontSize: '13px',
                  color: 'var(--theme-text-secondary)',
                  margin: 0,
                  lineHeight: '1.6',
                }}
              >
                This is the only time you'll see the API Secret in plain text. After closing this dialog, 
                the secret will be masked for security. Please copy and store these credentials securely.
              </p>
            </div>
          </div>

          {/* API Key */}
          <div style={{ marginBottom: '20px' }}>
            <label 
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--theme-text-primary)',
                marginBottom: '8px',
              }}
            >
              API Key
            </label>
            <div 
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <input
                type="text"
                value={apiKey}
                readOnly
                style={{
                  width: '100%',
                  padding: '12px 48px 12px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-primary)',
                  color: 'var(--theme-text-primary)',
                  fontSize: '14px',
                  fontFamily: 'monospace',
                }}
              />
              <button
                onClick={() => handleCopy(apiKey, 'key')}
                style={{
                  position: 'absolute',
                  right: '8px',
                  padding: '8px',
                  borderRadius: '6px',
                  border: 'none',
                  background: copiedKey ? 'var(--theme-emerald-500)' : 'var(--theme-bg-tertiary)',
                  color: copiedKey ? 'white' : 'var(--theme-text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
                className="theme-hover"
              >
                {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* API Secret */}
          <div style={{ marginBottom: '24px' }}>
            <label 
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--theme-text-primary)',
                marginBottom: '8px',
              }}
            >
              API Secret
            </label>
            <div 
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <input
                type="text"
                value={apiSecret}
                readOnly
                style={{
                  width: '100%',
                  padding: '12px 48px 12px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-primary)',
                  color: 'var(--theme-text-primary)',
                  fontSize: '14px',
                  fontFamily: 'monospace',
                }}
              />
              <button
                onClick={() => handleCopy(apiSecret, 'secret')}
                style={{
                  position: 'absolute',
                  right: '8px',
                  padding: '8px',
                  borderRadius: '6px',
                  border: 'none',
                  background: copiedSecret ? 'var(--theme-emerald-500)' : 'var(--theme-bg-tertiary)',
                  color: copiedSecret ? 'white' : 'var(--theme-text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
                className="theme-hover"
              >
                {copiedSecret ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Copy Both Button */}
          <button
            onClick={() => {
              const combined = `API Key: ${apiKey}\nAPI Secret: ${apiSecret}`;
              navigator.clipboard.writeText(combined);
            }}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid var(--theme-border-primary)',
              background: 'var(--theme-bg-tertiary)',
              color: 'var(--theme-text-primary)',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '24px',
            }}
            className="theme-hover"
          >
            <Copy className="w-4 h-4" />
            Copy Both Credentials
          </button>
        </div>

        {/* Footer */}
        <div 
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--theme-border-primary)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
          }}
        >
          <button
            onClick={handleConfirm}
            style={{
              padding: '10px 24px',
              borderRadius: '8px',
              background: 'var(--theme-emerald-500)',
              color: 'white',
              border: 'none',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            I've Saved My Credentials
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;