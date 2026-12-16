export default function FileSystemWizardStepIntro({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div>
      <h2 className="font-duco text-lg font-semibold text-gray-900 dark:text-white/90">
        {title}
      </h2>
      <p className="mt-1 text-muted-foreground-sm">{subtitle}</p>
    </div>
  );
}