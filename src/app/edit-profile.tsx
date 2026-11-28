import { router } from 'expo-router';
import { ProfileForm } from '../components/ProfileForm';
import { useStore } from '../data/store';

export default function EditProfile() {
  const { me, saveProfile } = useStore();
  return (
    <ProfileForm
      initial={me}
      submitLabel="Save"
      onSubmit={async (p) => {
        await saveProfile(p);
        router.back();
      }}
    />
  );
}
