export interface ChangePasswordData {
    currentPassword: string;
    newPassword: string;
}

export interface ChangePasswordFormData extends ChangePasswordData {
    confirmPassword: string;
}