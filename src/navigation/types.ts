import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Home: undefined;
  HowToPlay: undefined;
  CreateGame: undefined;
  PlayerSetup: undefined;
  RoleReveal: undefined;
  Gameplay: undefined;
  Results: undefined;
  Voting: undefined;
  Reveal: undefined;
  Statistics: undefined;
  Settings: undefined;
};

export type Nav = NativeStackNavigationProp<RootStackParamList>;
