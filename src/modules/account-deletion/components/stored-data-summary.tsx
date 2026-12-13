import { getMessages } from "@/i18n";

export function StoredDataSummary() {
  const { accountDeletion } = getMessages();
  return (
    <div className="space-y-4 text-sm">
      <ul className="list-disc space-y-1.5 pl-5">
        {accountDeletion.storedData.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="text-muted">{accountDeletion.notStoredData}</p>
      <p className="text-muted">{accountDeletion.retention}</p>
    </div>
  );
}
