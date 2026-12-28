import { Component } from 'react';

export class ResultsBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <p role="alert" className="error">Search results couldn’t load. Clear your search to try again.</p>;
    }
    return this.props.children;
  }
}
