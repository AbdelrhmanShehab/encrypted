"use client";
import T from "@/components/T";

import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center p-10 text-center bg-[#050705] rounded-2xl border border-bone/10 my-4">
          <h2 className="text-lg font-bold text-bone mb-2"><T en="Something went wrong" ar="حصل خطأ" /></h2>
          <p className="text-sm text-bone/55 mb-4">
            We encountered an unexpected error in this section.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="btn-green !px-5 !py-2 !text-sm"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
