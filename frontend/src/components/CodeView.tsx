import React from 'react';
import { Download } from 'lucide-react';

interface CodeViewProps {
  code: string;
}

export const CodeView: React.FC<CodeViewProps> = ({ code }) => {
  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([code], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "updated_code.py";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="w-full h-full relative bg-gray-50 pt-16">
      <div className="absolute top-20 right-6 z-10">
        <button
          onClick={handleDownload}
          className="flex items-center space-x-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 shadow-sm transition-colors"
        >
          <Download size={16} />
          <span className="text-sm font-medium">Download</span>
        </button>
      </div>

      <div className="w-full h-full overflow-auto p-6 font-mono text-sm text-gray-800 pb-32">
        <pre className="m-0">
          <code>{code || "// No code available yet"}</code>
        </pre>
      </div>
    </div>
  );
};
