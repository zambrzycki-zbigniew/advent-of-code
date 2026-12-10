<template>
  <div class="d-flex">
    <v-card class="my-1" density="compact">
      <v-card-subtitle class="mt-1 d-flex align-center">
        <!-- <v-icon icon="mdi-check" color="success" /> -->
        <span>Part 1</span>
      </v-card-subtitle>
      <v-card-subtitle class="d-flex align-center justify-start">
        <span class="mt-n1 text-caption" v-if="resultTime[0] !== null">
          {{ Math.round(resultTime[0] * 1000) / 1000 }} ms
        </span>
      </v-card-subtitle>
      <v-card-text class="ma-0 pa-1">
        <v-container class="ma-0 pa-0 ml-3" min-width="150px">
          <v-row>
            <v-col>
              <div v-if="result[0] !== null">{{ result[0] }}</div>
              <v-progress-circular indeterminate v-else-if="rawInput" />
              <div v-else class="text-caption">No input yet</div>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>
    </v-card>
    <v-card class="my-1 ml-1" density="compact">
      <v-card-subtitle class="mt-1 d-flex align-center">
        <!-- <v-icon icon="mdi-check" color="success" /> -->
        <span>Part 2</span>
      </v-card-subtitle>
      <v-card-subtitle class="d-flex align-center justify-start">
        <span class="mt-n1 text-caption" v-if="resultTime[1] !== null">
          {{ Math.round(resultTime[1] * 1000) / 1000 }} ms
        </span>
      </v-card-subtitle>
      <v-card-text class="ma-0 pa-1">
        <v-container class="ma-0 pa-0 ml-3" min-width="150px">
          <v-row>
            <v-col>
              <div v-if="result[1] !== null">{{ result[1] }}</div>
              <v-progress-circular indeterminate v-else-if="rawInput" />
              <div v-else class="text-caption">No input yet</div>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>
    </v-card>
    <v-btn class="my-1 ml-1" height="auto" @click="showcaseDialog = true" v-if="!allowPeek">Show solution</v-btn>
    <v-btn class="my-1 ml-1" height="auto" v-if="isDev && !allowPeek" @click="devBypass">Preview</v-btn>
  </div>
  <Showcase :year="year" :day="day" v-if="allowPeek" />
  <v-dialog v-model="showcaseDialog" max-width="800px">
    <v-card>
      <v-card-title>
        <span class="text-h6">Hold on there, partner!</span>
      </v-card-title>
      <v-card-text>
        <v-container>
          <v-row>
            <!-- Left column for image -->
            <v-col cols="5">
              <span> {{ peekBanter }}</span>
              <v-img src="@/assets/elf.png" max-height="600px" contain></v-img>
            </v-col>

            <!-- Right column for inputs -->
            <v-col cols="7">
              <v-textarea v-model="peekInputText" label="Your Input" rows="20" outlined></v-textarea>

              <v-row class="mt-4">
                <v-col>
                  <v-text-field v-model="peekPart1Solution" label="Your Part 1 Solution" type="number"
                    outlined></v-text-field>
                </v-col>
                <v-col>
                  <v-text-field v-model="peekPart2Solution" label="Your Part 2 Solution" type="number"
                    outlined></v-text-field>
                </v-col>
              </v-row>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn variant="text" @click="closeDialog">{{
          allowPeek ? "Exit" : "Cancel"
        }}</v-btn>
        <v-btn variant="text" :loading="peekLoading" :disabled="peekLoading || allowPeek" v-if="!allowPeek"
          @click="checkSolutions">
          Check
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from "vue";
import Showcase from "../showcase.vue";
const isDev = process.env.NODE_ENV !== "production";

const props = defineProps({
  year: {
    type: Number,
    required: true,
  },
  exampleTexts: {
    type: Array,
    required: true,
  },
  part: {
    type: [Number, null],
    required: false,
    default: null,
  },
  day: {
    type: Number,
    required: true,
  },
  rawInput: {
    type: String,
    required: true,
  },
});

const showcaseDialog = ref(false);

const emit = defineEmits(["onExample"]);
const exampleResult = ref([null, null]);
const exampleTime = ref([null, null]);

const result = ref([null, null]);
const resultTime = ref([null, null]);
const isCalculating = ref(false);
let worker;

const peekInputText = ref("");
const peekPart1Solution = ref(null);
const peekPart2Solution = ref(null);
const peekSolutions = ref([null, null]);
const allowPeek = ref(false);
const peekLoading = ref(false);
const peekPromise = ref(new Promise((r) => r));
const peekBanter = ref(
  "There's a toll on this road—you need to provide your input and solutions before you can check how I got mine!"
);
const closeDialog = () => {
  showcaseDialog.value = false;
};

const devBypass = () => {
  if (!isDev) return;
  allowPeek.value = true;
  showcaseDialog.value = false;
};

const postTask = (type, rawInput, peek = false) => {
  worker.postMessage({ type, year: props.year, day: props.day, rawInput, peek });
};

const checkSolutions = () => {
  try {
    const part1Correct =
      parseInt(peekPart1Solution.value) === parseInt(result.value[0]);
    const part2Correct =
      parseInt(peekPart2Solution.value) === parseInt(result.value[1]);
    const inputMatches =
      peekInputText.value.replace(/\r\n/g, "\n") === props.rawInput.replace(/\r\n/g, "\n");
    if (!(part1Correct && part2Correct) && !inputMatches) {
      peekBanter.value = "'aight, let me see...";
      peekPromise.value = new Promise((resolve) => setTimeout(resolve, 1000));
      peekLoading.value = true;
      peekSolutions.value = [null, null];
      postTask("solvePart1", peekInputText.value, true);
      postTask("solvePart2", peekInputText.value, true);
    } else {
      peekBanter.value =
        "Trying to swindle an elf with a gun using his own solutions? No wonder you couldn't come up with your own!";
    }
  } catch (error) {
    console.error("Error in checkSolutions:", error);
    peekLoading.value = false;
    peekBanter.value =
      "Something went wrong. If anyone asks, we've never seen each other.";
  }
};

onMounted(() => {
  worker = new Worker(new URL("@/workers/solveWorker.js", import.meta.url), {
    type: "module",
  });

  worker.onmessage = (event) => {
    const { type, partialResult, peek, durationMs } = event.data;
    if (type === "error") {
      console.error(event.data.error);
      if (peek) {
        peekLoading.value = false;
        peekBanter.value = "Something went wrong. If anyone asks, we've never seen each other.";
      }
      return;
    }
    if (!peek) {
      if (type === "solvePart1") {
        result.value[0] = partialResult;
        resultTime.value[0] = durationMs ?? null;
      } else if (type === "solvePart2") {
        result.value[1] = partialResult;
        resultTime.value[1] = durationMs ?? null;
      } else if (type === "examplePart1") {
        exampleResult.value[0] = partialResult;
        exampleTime.value[0] = durationMs ?? null;
        emit("onExample", {
          results: [[exampleResult.value[0]], [exampleResult.value[1]]],
          times: [...exampleTime.value],
        });
      } else if (type === "examplePart2") {
        exampleResult.value[1] = partialResult;
        exampleTime.value[1] = durationMs ?? null;
        emit("onExample", {
          results: [[exampleResult.value[0]], [exampleResult.value[1]]],
          times: [...exampleTime.value],
        });
      }
    } else {
      if (type === "solvePart1") peekSolutions.value[0] = partialResult;
      else if (type === "solvePart2") peekSolutions.value[1] = partialResult;
      peekPromise.value.then(() => {
        if (
          parseInt(peekPart1Solution.value) === peekSolutions.value[0] &&
          parseInt(peekPart2Solution.value) === peekSolutions.value[1]
        ) {
          allowPeek.value = true;
          peekLoading.value = false;
          peekBanter.value = "Okay, looks fine. Get on with it then!";
        } else if (
          peekSolutions.value[0] !== null &&
          peekSolutions.value[1] !== null
        ) {
          peekLoading.value = false;
          peekBanter.value = "... I don't like 'em.";
        }
      });
    }
  };

  worker.onerror = (error) => {
    console.error("Worker error:", error);
    isCalculating.value = false;
  };

  watch(
    [
      () => props.year,
      () => props.day,
      () => props.part,
      () => props.rawInput,
      () => props.exampleTexts[0],
      () => props.exampleTexts[1],
    ],
    ([, , part, rawInput, example1, example2]) => {
      allowPeek.value = false;
      if (example1 && (part === 1 || part === null)) postTask("examplePart1", example1);
      if (example2 && (part === 2 || part === null)) postTask("examplePart2", example2);
      if (part === 1 || part === null) postTask("solvePart1", rawInput);
      if (part === 2 || part === null) postTask("solvePart2", rawInput);
    },
    { immediate: true }
  );
});

onUnmounted(() => {
  worker.terminate();
});
</script>
