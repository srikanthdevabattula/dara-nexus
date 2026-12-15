package com.paper.scheduler;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.paper.service.ExamReleaseService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class ExamReleaseScheduler {

    private final ExamReleaseService examReleaseService;

    // CHECK EXAMS THAT ARE READY FOR RELEASE
    @Scheduled(fixedDelay = 30000)
    public void releaseExams() {

        log.debug("Checking scheduled exams for release");

        try {
            examReleaseService.processScheduledExams();
        } catch (Exception ex) {
            log.error("Error processing scheduled exams", ex);
        }
    }

    // EXPIRE EXAMS AFTER DOWNLOAD WINDOW
    @Scheduled(fixedDelay = 30000)
    public void expireExams() {

        log.debug("Checking exams for expiry");

        try {
            examReleaseService.processExpiredExams();
        } catch (Exception ex) {
            log.error("Error processing expired exams", ex);
        }
    }
}