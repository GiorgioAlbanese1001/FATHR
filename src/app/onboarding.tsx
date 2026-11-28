import { ProfileForm } from '../components/ProfileForm';
import { useStore } from '../data/store';

export default function Onboarding() {
  const { saveProfile } = useStore();
  // Saving the profile flips the app into signed-up mode, which shows the main tabs.
  return <ProfileForm submitLabel="Join Brthr" onSubmit={saveProfile} />;
}
