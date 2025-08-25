export interface PersonalizeConfig {
  projectUid: string
  region: 'us' | 'eu' | 'azure-na' | 'azure-eu' | 'gcp-na' | 'gcp-eu' | 'au'
  environment: string
}

export const personalizeConfig: PersonalizeConfig = {
  projectUid: import.meta.env.VITE_PERSONALIZE_PROJECT_UID || '',
  region: (import.meta.env.VITE_PERSONALIZE_REGION as PersonalizeConfig['region']) || 'us',
  environment: import.meta.env.VITE_PERSONALIZE_ENVIRONMENT || 'production'
}

export const getPersonalizeBaseUrl = (region: string): string => {
  const regionMap: Record<string, string> = {
    'us': 'https://personalize-edge.contentstack.com',
    'eu': 'https://eu-personalize-edge.contentstack.com',
    'azure-na': 'https://azure-na-personalize-edge.contentstack.com',
    'azure-eu': 'https://azure-eu-personalize-edge.contentstack.com',
    'gcp-na': 'https://gcp-na-personalize-edge.contentstack.com',
    'gcp-eu': 'https://gcp-eu-personalize-edge.contentstack.com',
    'au': 'https://au-personalize-edge.contentstack.com'
  }
  
  return regionMap[region] || regionMap['us']
} 