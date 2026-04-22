import { MembershipFormData } from "@shared/schema";

export function calculateProgress(data: Partial<MembershipFormData>): number {
  const requiredFields = [
    'fullName',
    'dateOfBirth', 
    'email',
    'address',
    'maritalStatus',
    'agreeToStatutes',
    'readStatement',
    'agreeWithStatement', 
    'hasDisagreements',
    'covenantAgreement'
  ];

  const completedFields = requiredFields.filter(field => {
    const value = data[field as keyof MembershipFormData];
    if (field === 'covenantAgreement') {
      return value === true;
    }
    return value && String(value).trim() !== '';
  });

  return Math.round((completedFields.length / requiredFields.length) * 100);
}

export function saveDraft(data: Partial<MembershipFormData>): void {
  try {
    localStorage.setItem('churchMembershipDraft', JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save draft:', error);
  }
}

export function loadDraft(): Partial<MembershipFormData> {
  try {
    const draft = localStorage.getItem('churchMembershipDraft');
    return draft ? JSON.parse(draft) : {};
  } catch (error) {
    console.error('Failed to load draft:', error);
    return {};
  }
}
