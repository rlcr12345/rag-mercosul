CREATE TABLE `agreements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agreementId` varchar(255) NOT NULL,
	`name` varchar(500) NOT NULL,
	`url` text,
	`language` varchar(10) DEFAULT 'pt',
	`status` varchar(100),
	`agreementType` varchar(200),
	`signatureDate` varchar(50),
	`entryIntoForceDate` varchar(50),
	`themes` json,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agreements_id` PRIMARY KEY(`id`),
	CONSTRAINT `agreements_agreementId_unique` UNIQUE(`agreementId`)
);
--> statement-breakpoint
CREATE TABLE `child_chunks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`chunkId` varchar(255) NOT NULL,
	`parentId` varchar(255) NOT NULL,
	`agreementId` varchar(255) NOT NULL,
	`chunkText` text NOT NULL,
	`chunkIndex` int NOT NULL,
	`embedding` json,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `child_chunks_id` PRIMARY KEY(`id`),
	CONSTRAINT `child_chunks_chunkId_unique` UNIQUE(`chunkId`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agreementId` varchar(255) NOT NULL,
	`fileName` varchar(500) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`mimeType` varchar(100),
	`fileSize` int,
	`isProcessed` boolean DEFAULT false,
	`processedAt` timestamp,
	`uploadedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parent_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parentId` varchar(255) NOT NULL,
	`agreementId` varchar(255) NOT NULL,
	`documentType` enum('chapter','section','article','annex','appendix','general') NOT NULL,
	`reference` varchar(500),
	`title` text,
	`fullText` text NOT NULL,
	`tags` json,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parent_documents_id` PRIMARY KEY(`id`),
	CONSTRAINT `parent_documents_parentId_unique` UNIQUE(`parentId`)
);
--> statement-breakpoint
CREATE TABLE `queries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`queryText` text NOT NULL,
	`queryType` enum('single','comparison','specific_clause','operational'),
	`agreementsFilter` json,
	`themesFilter` json,
	`responseText` text,
	`sourcesUsed` json,
	`feedbackRating` int,
	`feedbackComment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `queries_id` PRIMARY KEY(`id`)
);
