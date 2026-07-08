import React, { useState } from "react";
import { KeyRound, Save } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { Card } from "../../components/common/Card";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../context/ToastContext";
import { getInitials } from "../../utils/formatters";

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { toast } = useToast();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    setProfileErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validateProfile = () => {
    const nextErrors = {};
    if (!profileForm.fullName.trim()) nextErrors.fullName = "Full name is required";
    if (!profileForm.email.trim()) nextErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(profileForm.email)) nextErrors.email = "Enter a valid email address";
    setProfileErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfile()) return;

    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    setPasswordErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validatePassword = () => {
    const nextErrors = {};
    if (!passwordForm.oldPassword) nextErrors.oldPassword = "Current password is required";
    if (!passwordForm.newPassword) nextErrors.newPassword = "New password is required";
    else if (passwordForm.newPassword.length < 6) nextErrors.newPassword = "Password must be at least 6 characters";
    if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }
    setPasswordErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;

    setSavingPassword(true);
    try {
      await changePassword(passwordForm);
      toast.success("Password changed successfully");
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage your account information" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
              {getInitials(user?.fullName)}
            </div>
            <p className="mt-3 text-base font-semibold text-slate-800">{user?.fullName}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <Badge className="mt-2">{user?.role}</Badge>
          </div>
        </Card>

        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card title="Profile Information">
            <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4" noValidate>
              <Input
                label="Full Name"
                name="fullName"
                value={profileForm.fullName}
                onChange={handleProfileChange}
                error={profileErrors.fullName}
                required
              />
              <Input
                label="Email Address"
                name="email"
                type="email"
                value={profileForm.email}
                onChange={handleProfileChange}
                error={profileErrors.email}
                required
              />
              <div>
                <Button type="submit" icon={Save} loading={savingProfile}>
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>

          <Card title="Change Password">
            <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4" noValidate>
              <Input
                label="Current Password"
                name="oldPassword"
                type="password"
                value={passwordForm.oldPassword}
                onChange={handlePasswordChange}
                error={passwordErrors.oldPassword}
                required
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="New Password"
                  name="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  error={passwordErrors.newPassword}
                  hint="At least 6 characters"
                  required
                />
                <Input
                  label="Confirm New Password"
                  name="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  error={passwordErrors.confirmPassword}
                  required
                />
              </div>
              <div>
                <Button type="submit" icon={KeyRound} loading={savingPassword} variant="secondary">
                  Update Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
