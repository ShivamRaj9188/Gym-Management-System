import { Component } from "react";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        console.error("ErrorBoundary caught:", error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <>
                    <h1 className="title">Something went wrong.</h1>
                    <p className="lede">Reload the page to try again.</p>
                    <div><button type="button" className="btn" onClick={() => window.location.reload()}>Reload</button></div>
                </>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
