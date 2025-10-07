import { GitHubIcon, LinkedInIcon } from "../icons/icons";

function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground md:flex-row md:px-6">
        <p className="text-pretty">
          © {new Date().getFullYear()} People Analytics. All rights reserved.
        </p>
        <div className="flex items-center gap-3">
          <a
            href="https://github.com/Harshsanas/ag-grid-table"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="rounded-md p-2 hover:bg-accent hover:text-foreground transition-colors"
          >
            <GitHubIcon className="h-5 w-5" />
          </a>
          <a
            href="https://www.linkedin.com/in/harshitsanas/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="rounded-md p-2 hover:bg-accent hover:text-foreground transition-colors"
          >
            <LinkedInIcon className="h-5 w-5" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
export default Footer;
