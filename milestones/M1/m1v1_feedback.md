# Milestone 1 Version 1 Feedback

This file contains feedback for Checkpoints 2 and 3 of Milestone 1 Version 1.

---

## Checkpoint #2

The following feedback is for your `m1v1.pdf` document. If a section is not mentioned in this feedback, then it is acceptable and does not require further revision for Version 2.

### Functional Requirements

Excellent work on the functional requirements that were provided. However, I believe functional requirements are missing for several entities described in the Main Data Items and Entities section.

According to your document, you described 27 entities, but your functional requirements only cover 9 of them. Additionally, some entities referenced in the Functional Requirements section are not described in the Main Data Items and Entities section.

Functional requirements should be provided for all entities described in the Main Data Items and Entities section. Likewise, if you define requirements for entities that are not described earlier in the document, then you are effectively addressing your own engineering needs rather than the client's needs. This is an important distinction in requirements engineering and one of the key lessons of this milestone.

### Non-Functional Requirements

Overall, the non-functional requirements are good.

One improvement would be to include requirements for coding standards and browser support. Browser compatibility requirements should be specific and identify the versions that will be officially supported. For example, rather than stating that the application supports Safari, specify the Safari versions that are supported.

### Team Contributions

The Team Contributions section should also include contributions related to Checkpoint #3.

---

## Checkpoint #3

The following feedback is for Checkpoint #3.

### Credentials Folder

* Please do not store API keys in the repository. The milestone instructions did not require API keys to be included in the repository. The requirement was to explain how they are stored and managed.
* Your SSH access instructions are missing an important step. Before using the PEM file, the user must change its permissions using `chmod 400`. This is important because non-technical managers may need to access the cloud instance, and without this step they will not be able to connect successfully.

I was able to access both your cloud instance and database through SSH. However, I had to rely on my own knowledge because the instructions were incomplete. The required instructions for handling the PEM file were missing.

### Throw Away Prototype

I understand that this requirement is not explicitly stated in the milestone guidelines for the throw away prototype. However, during the first week of class, when Milestone 1 was assigned, I explained how the About page should be implemented and even drew an example on the whiteboard.

The About page was expected to contain:

* A picture of each team member.
* A brief introduction for each team member.

Based on the current implementation, these required elements are missing.

In addition, based on the current state of the About page and my review of the repository commits, it is not clear whether all team members contributed code to this page.

---

## General Comments

Overall, this is a good milestone submission and an excellent start to the semester.

I understand that some team members were unable to attend class during the first week with my prior approval. However, this does not exempt the team from following the instructions discussed in class for the throw away prototype.

I will let this issue go for this milestone. However, for future prototypes, please make sure to follow both the instructions provided in class and the instructions documented in the README files. These two sources complement each other. During class, I often clarify ambiguities that may exist in the written instructions, which is one of the reasons attendance is important in this course.

