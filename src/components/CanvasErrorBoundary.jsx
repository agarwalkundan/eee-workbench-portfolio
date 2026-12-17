import { Component } from 'react';

export default class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'WebGL initialization failed.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#E6E0D4] p-6 text-[#1F2225]">
          <div className="max-w-md rounded-2xl border border-[#CFC6B4] bg-[#F5F2EB] p-6 shadow-lg">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7A2E3A]">
              KA-EEE-WB01 // 3D RENDERER NOTICE
            </p>
            <h2 className="mt-2 text-lg font-bold">WebGL Workbench Unavailable</h2>
            <p className="mt-2 text-sm text-[#55524B]">
              Hardware-accelerated WebGL could not be initialized in this browser context ({this.state.message}). Use the component quick-jump bar below to browse every portfolio section.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
