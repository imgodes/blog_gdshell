// Componentes disponíveis em todo arquivo .mdx, sem precisar de import.
import Card from './Card.astro';
import CardImage from './CardImage.astro';
import CardPart from './CardPart.astro';
import Column from './Column.astro';
import Columns from './Columns.astro';
import ConventionScene from './ConventionScene.astro';
import CpuCycle from './CpuCycle.astro';
import CpuFactorial from './CpuFactorial.astro';
import Figure from './Figure.astro';
import ImageOnClick from './ImageOnClick.astro';
import LevelsScene from './LevelsScene.astro';
import Slide from './Slide.astro';
import Slides from './Slides.astro';
import StackTasks from './StackTasks.astro';
import StackVariables from './StackVariables.astro';
import Step from './Step.astro';
import Stepper from './Stepper.astro';
import SwitchScene from './SwitchScene.astro';
import TabItem from './TabItem.astro';
import Tabs from './Tabs.astro';
import Timeline from './Timeline.astro';
import TimelineItem from './TimelineItem.astro';
import VoltageScene from './VoltageScene.astro';

export const components = {
  Card,
  CardHeader: CardPart,
  CardBody: CardPart,
  CardFooter: CardPart,
  CardImage,
  Column,
  Columns,
  ConventionScene,
  CpuCycle,
  CpuFactorial,
  Figure,
  ImageOnClick,
  LevelsScene,
  Slide,
  Slides,
  StackTasks,
  StackVariables,
  Step,
  Stepper,
  SwitchScene,
  TabItem,
  Tabs,
  Timeline,
  TimelineItem,
  VoltageScene,
};
